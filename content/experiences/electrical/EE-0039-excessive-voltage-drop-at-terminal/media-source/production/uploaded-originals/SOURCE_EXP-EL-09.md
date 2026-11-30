## EXP-EL-09 · Excessive Voltage Drop at Terminal
**ES:** Caída de tensión por conexión defectuosa. **Dificultad:** intermedia. **Notebook:** 01, 04, 07, 18, 23.

**Escenario:** actuador 24 VDC `-Y4` funciona en vacío pero falla al accionar. Fuente PS2 mantiene 24,1 V durante orden. En Y4 se registran 23,9 V sin carga y 16,9 V bajo carga de 1,4 A. La diferencia aparece principalmente en un terminal `-X4:12`; registro técnico autorizado muestra caída de 6,8 V a través de esa conexión bajo carga. Con el circuito aislado, la inspección identifica borne con apriete fuera de especificación y daño térmico.

**Causa raíz:** resistencia de contacto elevada en X4:12; a 1,4 A, una caída de 6,8 V corresponde a resistencia equivalente aproximada de 4,9 Ω en ese estado. No se presume resistencia constante con temperatura.

**D1:** A) Comparar tensión de fuente y carga en el mismo estado de funcionamiento. **Correcta.** B) Medir solo en vacío. **Incorrecta.** C) Cambiar PLC. **Incorrecta.**

**D2:** A) PS2=24,1 V y Y4=16,9 V bajo carga indican caída en distribución. **Correcta.** B) La fuente cae a 16,9 V. **Incorrecta.** C) Y4 recibe 24,1 V. **Incorrecta.**

**D3:** A) 6,8 V a través de X4:12 bajo carga es anómalo para una conexión prevista de baja resistencia. **Correcta.** B) Es la caída normal de cualquier borne. **Incorrecta.** C) Prueba error de programa. **Incorrecta.**

**D4:** A) Eliminar fusible para reducir resistencia. **Incorrecta.** B) Inspección aislada confirma deterioro de terminal; reparar según especificación. **Correcta.** C) Subir salida de fuente a 31 V para compensar. **Incorrecta y arriesgado.**

**D5:** A) Verificar caída de tensión bajo carga tras reparar y revisar calentamiento y estado del borne. **Correcta.** B) Cerrar caso al ver 24 V en vacío. **Incorrecta.** C) Sustituir Y4 sin prueba. **Incorrecta.**

**Evidencias:** E1 esquema PS2-X4-Y4; E2 tabla sin carga/con carga; E3 caída localizada X4:12 y acta de inspección; E4 registro de tensión estable tras reparación. **Resolución:** reparar conexión y revisar causa de deterioro.

