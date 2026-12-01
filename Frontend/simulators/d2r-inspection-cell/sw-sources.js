import historical from "./sources.js";

const udt = (name, fields) => `TYPE "${name}"
VERSION : 0.1
   STRUCT
${fields.map(([id, type]) => "      " + id + " : " + type + ";").join("\n")}
   END_STRUCT;
END_TYPE
`;
const fields = (names, type = "Bool") => names.split(" ").map(name => [name, type]);

export default {
  ...historical,
  "types/UDT_ICField.udt": udt("UDT_ICField", fields("DI_MagazinePart DI_InspectionPresent DI_RejectPosition DI_PusherRetracted DI_PusherExtended DI_ExitA DI_ExitB DI_DriveReady DI_DriveFault DI_FeederHome DI_AirPressureOK ProcessPermit")),
  "types/UDT_ICOutput.udt": udt("UDT_ICOutput", fields("DO_ConveyorRun DO_FeederValve DO_PusherValve")),
  "types/UDT_ICCommands.udt": udt("UDT_ICCommands", fields("Start FinishPart ResetHmi Auto")),
  "types/UDT_ICVisionIn.udt": udt("UDT_ICVisionIn", fields("Ready Busy Done Valid OK Fault")),
  "types/UDT_ICVisionOut.udt": udt("UDT_ICVisionOut", fields("Trigger Ack")),
  "types/UDT_ICParameters.udt": udt("UDT_ICParameters", [
    ...fields("FeedMax VisionTravelMax VisionMax SortTravelMax SortSettle DischargeMax RetractMax", "Time"),
    ["BatchSize", "UInt"],
  ]),
  "types/UDT_ICStatus.udt": udt("UDT_ICStatus", [
    ...fields("Phase Alarm Destination", "Int"), ...fields("OkCount NokCount", "UInt"),
    ...fields("Ready Running FinishPending AutoSelected AlarmAcknowledged"),
  ]),
  "functions/FC_ICParametersOK.scl": `FUNCTION "FC_ICParametersOK" : Bool
VAR_INPUT
    Config : "UDT_ICParameters";
END_VAR
BEGIN
    #FC_ICParametersOK := (#Config.BatchSize > 0) AND
        (#Config.FeedMax > T#0ms) AND (#Config.VisionTravelMax > T#0ms) AND
        (#Config.VisionMax > T#0ms) AND (#Config.SortTravelMax > T#0ms) AND
        (#Config.SortSettle > T#0ms) AND (#Config.DischargeMax > T#0ms) AND
        (#Config.RetractMax > T#0ms);
END_FUNCTION
`,
  "blocks/FB_ICCell.scl": `FUNCTION_BLOCK "FB_ICCell"
VERSION : 0.1
VAR_INPUT
    Field : "UDT_ICField";
    Command : "UDT_ICCommands";
    Config : "UDT_ICParameters";
    Vision : "UDT_ICVisionIn";
END_VAR
VAR_OUTPUT
    Plant : "UDT_ICOutput";
    Camera : "UDT_ICVisionOut";
    Status : "UDT_ICStatus";
END_VAR
VAR
    PrevStart : Bool;
    PrevReset : Bool;
    PreviousPhase : Int := -1;
    PhaseTimer : TON;
    SettleTimer : TON;
    FeedLeftHome : Bool;
    SeenDischargeExit : Bool;
    SeenExtension : Bool;
    TriggerIssued : Bool;
    AckPending : Bool;
END_VAR
VAR_TEMP
    StartEdge : Bool;
    ResetEdge : Bool;
    Permit : Bool;
    AtHome : Bool;
    StablePhase : Bool;
    TimedPhase : Bool;
    Limit : Time;
    Dispatched : Bool;
END_VAR
BEGIN
    #StartEdge := #Command.Start AND NOT #PrevStart;
    #ResetEdge := #Command.ResetHmi AND NOT #PrevReset;
    #PrevStart := #Command.Start;
    #PrevReset := #Command.ResetHmi;
    #Permit := #Field.ProcessPermit AND #Field.DI_DriveReady AND
        NOT #Field.DI_DriveFault AND #Field.DI_AirPressureOK;
    #AtHome := #Field.DI_FeederHome AND #Field.DI_PusherRetracted AND NOT #Field.DI_PusherExtended;

    #Plant.DO_ConveyorRun := FALSE;
    #Plant.DO_FeederValve := FALSE;
    #Plant.DO_PusherValve := FALSE;
    #Camera.Trigger := FALSE;
    IF NOT #Vision.Done THEN
        #AckPending := FALSE;
    END_IF;
    #Camera.Ack := #AckPending;

    #Limit := T#0ms;
    CASE #Status.Phase OF
        10: #Limit := #Config.FeedMax;
        20: #Limit := #Config.VisionTravelMax;
        30: #Limit := #Config.VisionMax;
        40: #Limit := #Config.SortTravelMax;
        60: #Limit := #Config.DischargeMax;
        70: #Limit := #Config.RetractMax;
    END_CASE;
    #StablePhase := #PreviousPhase = #Status.Phase;
    #TimedPhase := #Limit > T#0ms;
    #PhaseTimer(IN := #StablePhase AND #TimedPhase, PT := #Limit);
    #SettleTimer(IN := (#Status.Phase = 50) AND #Field.DI_RejectPosition, PT := #Config.SortSettle);
    #PreviousPhase := #Status.Phase;

    IF (#Status.Phase > 0) AND (#Status.Phase < 90) THEN
        IF NOT #Permit THEN
            #Status.Alarm := 10;
            #Status.Phase := 90;
        ELSIF #Vision.Fault AND (#Status.Phase = 30) THEN
            #Status.Alarm := 30;
            #Status.Phase := 90;
        ELSIF #PhaseTimer.Q THEN
            #Status.Alarm := 100 + #Status.Phase;
            #Status.Phase := 90;
        ELSIF (#Status.Phase = 50) AND NOT #Field.DI_RejectPosition THEN
            #Status.Alarm := 150;
            #Status.Phase := 90;
        END_IF;
    END_IF;
    IF #Command.FinishPart AND (#Status.Phase > 0) AND (#Status.Phase < 90) THEN
        #Status.FinishPending := TRUE;
    END_IF;

    CASE #Status.Phase OF
        0: // IDLE. Reset and start are mutually exclusive in this scan.
            IF #ResetEdge THEN
                #Status.OkCount := 0;
                #Status.NokCount := 0;
            ELSIF #StartEdge AND #Permit AND #AtHome AND #Field.DI_MagazinePart AND NOT #Vision.Fault AND
                NOT #Field.DI_ExitA AND NOT #Field.DI_ExitB AND "FC_ICParametersOK"(Config := #Config) THEN
                IF (#Status.OkCount + #Status.NokCount) >= #Config.BatchSize THEN
                    #Status.OkCount := 0;
                    #Status.NokCount := 0;
                END_IF;
                #Status.AutoSelected := #Command.Auto;
                #Status.FinishPending := NOT #Command.Auto;
                #FeedLeftHome := FALSE;
                #Status.Destination := 0;
                #Status.Phase := 10;
            END_IF;
        10: // FEED: leave home, then return after removing the valve command.
            IF NOT #Field.DI_FeederHome THEN #FeedLeftHome := TRUE; END_IF;
            #Plant.DO_FeederValve := NOT #FeedLeftHome;
            IF #FeedLeftHome AND #Field.DI_FeederHome THEN #Status.Phase := 20; END_IF;
        20: // TRAVEL_VISION
            #Plant.DO_ConveyorRun := NOT #Field.DI_InspectionPresent;
            IF #Field.DI_InspectionPresent THEN
                #TriggerIssued := FALSE;
                #Status.Phase := 30;
            END_IF;
        30: // INSPECT: one trigger after idle/ready, then consume the next result.
            IF NOT #TriggerIssued AND #Vision.Ready AND NOT #Vision.Busy AND NOT #Vision.Done THEN
                #Camera.Trigger := TRUE;
                #TriggerIssued := TRUE;
            ELSIF #TriggerIssued AND #Vision.Done THEN
                #Status.Destination := "FC_InspectionDestination"(
                    InspectionDone := #Vision.Done, InspectionValid := #Vision.Valid, VisionOK := #Vision.OK);
                #AckPending := TRUE;
                #Camera.Ack := TRUE;
                IF #Status.Destination <> 0 THEN
                    #Status.Phase := 40;
                ELSE
                    #Status.Alarm := 31;
                    #Status.Phase := 90;
                END_IF;
            END_IF;
        40: // TRAVEL_SORT
            #Plant.DO_ConveyorRun := NOT #Field.DI_RejectPosition;
            IF #Field.DI_RejectPosition THEN #Status.Phase := 50; END_IF;
        50: // SORT_STOP: conveyor stopped; dwell is a design parameter.
            IF #SettleTimer.Q THEN
                #SeenDischargeExit := FALSE;
                #SeenExtension := FALSE;
                #Status.Phase := 60;
            END_IF;
        60: // DISCHARGE via A (pusher) or B (conveyor).
            IF #Status.Destination = 1 THEN
                #Plant.DO_PusherValve := TRUE;
                #SeenExtension := #SeenExtension OR #Field.DI_PusherExtended;
                #SeenDischargeExit := #SeenDischargeExit OR #Field.DI_ExitA;
                #Dispatched := #SeenExtension AND #SeenDischargeExit;
            ELSE
                #Plant.DO_ConveyorRun := NOT #Field.DI_ExitB;
                #Dispatched := #Field.DI_ExitB;
            END_IF;
            IF #Dispatched THEN #Status.Phase := 70; END_IF;
        70: // PUSH_RETRACT: both exits clear before count/new piece.
            #Plant.DO_ConveyorRun := (#Status.Destination = 2) AND #Field.DI_ExitB;
            IF #AtHome AND NOT #Field.DI_ExitA AND NOT #Field.DI_ExitB THEN
                IF #Status.Destination = 1 THEN
                    #Status.OkCount := #Status.OkCount + 1;
                ELSE
                    #Status.NokCount := #Status.NokCount + 1;
                END_IF;
                IF NOT #Status.FinishPending AND #Field.DI_MagazinePart AND
                    ((#Status.OkCount + #Status.NokCount) < #Config.BatchSize) THEN
                    #FeedLeftHome := FALSE;
                    #Status.Destination := 0;
                    #Status.Phase := 10;
                ELSE
                    #Status.Phase := 0;
                END_IF;
            END_IF;
        90: // Operational acknowledgement. Safety remains external.
            IF #ResetEdge THEN
                #Status.AlarmAcknowledged := TRUE;
                IF #Permit AND #AtHome AND NOT #Vision.Fault AND NOT #Vision.Done AND
                    NOT #Field.DI_ExitA AND NOT #Field.DI_ExitB THEN
                    #Status.Alarm := 0;
                    #Status.AlarmAcknowledged := FALSE;
                    #Status.FinishPending := FALSE;
                    #Status.Phase := 0;
                END_IF;
            END_IF;
    END_CASE;
    #Status.Running := (#Status.Phase > 0) AND (#Status.Phase < 90);
    IF NOT #Status.Running THEN #Status.FinishPending := FALSE; END_IF;
    #Status.Ready := (#Status.Phase = 0) AND #Permit AND #AtHome AND NOT #Vision.Fault AND
        #Field.DI_MagazinePart AND NOT #Field.DI_ExitA AND NOT #Field.DI_ExitB AND
        "FC_ICParametersOK"(Config := #Config);
END_FUNCTION_BLOCK
`,
  "db/DB_ICProject.db": `DATA_BLOCK "DB_ICProject"
VERSION : 0.1
   STRUCT
      Field : "UDT_ICField";
      Command : "UDT_ICCommands";
      Config : "UDT_ICParameters";
      Vision : "UDT_ICVisionIn";
      Plant : "UDT_ICOutput";
      Camera : "UDT_ICVisionOut";
      Status : "UDT_ICStatus";
   END_STRUCT;
BEGIN
END_DATA_BLOCK
`,
  "db/DB_ICCell.db": `DATA_BLOCK "DB_ICCell"
VERSION : 0.1
"FB_ICCell"
BEGIN
END_DATA_BLOCK
`,
  "ob/OB1.scl": `ORGANIZATION_BLOCK "OB1"
VERSION : 0.1
BEGIN
    // DB boundary only. I/O tag binding requires a verified PLC project.
    "DB_ICCell"(Field := "DB_ICProject".Field,
        Command := "DB_ICProject".Command, Config := "DB_ICProject".Config, Vision := "DB_ICProject".Vision,
        Plant => "DB_ICProject".Plant, Camera => "DB_ICProject".Camera, Status => "DB_ICProject".Status);
END_ORGANIZATION_BLOCK
`,
};
