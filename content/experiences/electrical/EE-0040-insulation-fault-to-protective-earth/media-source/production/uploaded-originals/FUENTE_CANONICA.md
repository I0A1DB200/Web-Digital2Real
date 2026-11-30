## EXP-EL-10 · Insulation Fault to Protective Earth
**ES:** Defecto de aislamiento a masa. **Dificultad:** intermedia. **Notebook:** 09, 22, 24, 25.

**Escenario:** al activarse la resistencia calefactora `-EH1` de una máquina, actúa el diferencial `-RCD1`. No hay evidencia de sobrecorriente en la protección magnetotérmica asociada. Se observa humedad en la caja de conexiones. Tras consignación, desconexión de electrónica y preparación por personal autorizado, un ensayo de aislamiento apropiado registra resistencia anormalmente baja entre el circuito de EH1 y su envolvente conectada a PE, en comparación con límites aplicables al conjunto. La prueba se documenta sin publicar tensión ni umbral universales, pues dependen de equipo y norma.

**Causa raíz:** degradación de aislamiento en EH1 favorecida por humedad, con fuga a partes conectadas a PE. El diferencial actúa; no se anula para mantener producción.

**D1:** A) Diferenciar disparo diferencial de disparo por sobrecorriente. **Correcta.** B) Aumentar corriente nominal del magnetotérmico. **Incorrecta.** C) Puente de RCD1. **Incorrecta y peligroso.**

**D2:** A) El diferencial mide únicamente sobrecarga térmica. **Incorrecta.** B) El disparo es compatible con corriente residual; requiere localizar su origen. **Correcta.** C) Demuestra fallo PLC. **Incorrecta.**

**D3:** A) Correlación con EH1 y humedad prioriza circuito calefactor y aislamiento. **Correcta.** B) Es seguro que el neutro está desconectado. **Incorrecta.** C) Cambiar motor de cinta. **Incorrecta.**

**D4:** A) Medir aislamiento con EH1 energizada. **Incorrecta y peligroso.** B) Interpretar ensayo de aislamiento ya realizado en circuito aislado y preparado, conforme a especificación. **Correcta.** C) Desconectar PE para impedir fuga. **Incorrecta y peligroso.**

**D5:** A) Tras reparación autorizada y secado/recambio apropiado, repetir verificaciones eléctricas y función de protección. **Correcta.** B) Rearmar diferencial indefinidamente. **Incorrecta.** C) Mantener PE desconectado. **Incorrecta.**

**Evidencias:** E1 esquema RCD1/EH1/PE; E2 eventos correlacionados con orden EH1; E3 acta de inspección y aislamiento aislado, con criterios específicos de fabricante; E4 resultado de verificación final y protección operativa. **Resolución:** localizar y corregir componente/conexión afectado, controlar entrada de humedad, verificar con protocolo autorizado.
