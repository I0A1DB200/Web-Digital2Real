// Educational reference derived from the nominal model's accepted-result routing.
// This FC is not called by the JavaScript simulator and has not been compiled in TIA.
export default {
  "functions/FC_InspectionDestination.scl": `FUNCTION "FC_InspectionDestination" : Int
VAR_INPUT
    InspectionDone : Bool;
    InspectionValid : Bool;
    VisionOK : Bool;
END_VAR
BEGIN
    // Didactic destination enumeration: 0 = pending, 1 = A, 2 = B.
    #FC_InspectionDestination := 0;
    IF #InspectionDone AND #InspectionValid THEN
        IF #VisionOK THEN
            #FC_InspectionDestination := 1;
        ELSE
            #FC_InspectionDestination := 2;
        END_IF;
    END_IF;
END_FUNCTION
`,
};
