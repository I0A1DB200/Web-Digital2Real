// Presentation only. Entry/section identities, structure, code and engineering data
// belong to notebook.js. Keys are permanent section IDs, not display positions.
export const translations = {
  "article-001": {
    title: "Mostrar la velocidad de un transportador sin encoder",
    kicker: "Problema — Solución",
    excerpt: "Estima la velocidad del transportador con un sensor fotoeléctrico existente y lógica PLC, sin añadir un encoder.",
    coverAlt: "Transportador que utiliza un sensor fotoeléctrico y lógica PLC para estimar la velocidad de los paquetes sin encoder.",
    categories: ["Automatización industrial"],
    tags: ["Transportador", "Estimación de velocidad", "Sensor fotoeléctrico"],
    technologies: ["PLC", "Sensor fotoeléctrico"],
    sections: {
      s01: "Un encoder es el instrumento adecuado cuando un transportador necesita realimentación precisa del movimiento, posicionamiento o control en lazo cerrado. Sin embargo, muchas máquinas solo necesitan una velocidad estimada para supervisión, diagnóstico o cálculos de producción. En ese caso más limitado, un sensor fotoeléctrico que ya detecta los paquetes puede aportar información suficiente.",
      s02: "El reto",
      s03: "Añadir un encoder afecta a más aspectos que la lista de materiales. Puede requerir adaptación mecánica, cableado, una entrada PLC adecuada, actualización de planos y tiempo de puesta en marcha. También añade otro dispositivo que mantener. Ese trabajo resulta difícil de justificar cuando se necesita una indicación aproximada del proceso y no una realimentación precisa del movimiento.",
      s04: "La solución",
      s05: "Utiliza la longitud conocida del paquete como distancia medida. Inicia un temporizador del PLC cuando el borde delantero llegue al sensor y detenlo cuando salga el borde trasero. Dividir la longitud del paquete entre el tiempo de paso proporciona una estimación de la velocidad del transportador. La lógica necesita una detección clara de flancos y protección frente a tiempos de medición nulos o inválidos.",
      s06: { title: "Secuencia de medición", items: ["Detectar el borde delantero del paquete e iniciar la medición de tiempo.", "Detectar el borde trasero y detener la medición.", "Validar el intervalo medido.", "Dividir la longitud conocida del paquete entre el tiempo de paso.", "Poner el resultado a disposición de la supervisión o el diagnóstico."] },
      s08: "Nota de ingeniería",
      s09: { title: "Conoce los límites de la medición", content: "Este método mide la velocidad media mientras un paquete atraviesa el sensor. La precisión depende de una longitud y orientación uniformes del paquete, una detección fiable de flancos, el tiempo de respuesta del sensor y el tiempo de ciclo del PLC. Los productos también deben permanecer separados. Si el transportador acelera durante la medición, el resultado es la media del intervalo, no un valor instantáneo." },
      s10: { title: "Utiliza un encoder cuando la precisión determine el control del proceso", content: "El posicionamiento, la sincronización, las mediciones relacionadas con la seguridad y una realimentación fiable en lazo cerrado siguen requiriendo un encoder o sensor de movimiento adecuado." },
      s11: "Ideas clave",
      s12: ["Reutiliza una señal existente cuando el proceso solo necesite una estimación.", "Valida la geometría del paquete y las condiciones de temporización.", "Indica claramente que el resultado es una velocidad estimada.", "Elige un encoder cuando la precisión forme parte del control."],
      s13: "Conclusión",
      s14: "La mejor arquitectura de medición no es automáticamente la más sofisticada. Cuando una velocidad aproximada satisface el requisito real, una longitud de paquete conocida, un sensor fotoeléctrico y una lógica PLC compacta pueden aportar información útil sin hardware innecesario. La precisión debe responder a las necesidades del proceso, no a la costumbre."
    }
  },
  "article-002": {
    title: "De 500 segmentos a un bloque de función reutilizable",
    kicker: "Problema — Solución",
    excerpt: "Sustituye los segmentos PLC duplicados por datos estructurados y lógica de control reutilizable que crece mediante configuración.",
    coverAlt: "Comparación entre cientos de segmentos PLC duplicados y un bloque de función de control de motor reutilizable aplicado a un array de dispositivos.",
    categories: ["Arquitectura de software PLC"],
    tags: ["Lógica reutilizable", "Bloques de función", "Arrays", "Escalabilidad"],
    technologies: ["PLC", "Datos estructurados", "Bloques de función"],
    sections: {
      s01: "Un proyecto PLC se vuelve frágil cuando se copia lógica similar para cada motor, válvula o transportador. Duplicar un segmento parece inofensivo. Cientos de ellos crean versiones independientes del mismo comportamiento: cada corrección exige buscar por todo el proyecto y cada cambio de puesta en marcha amenaza la coherencia.",
      s02: "El reto",
      s03: "Los segmentos copiados divergen con el tiempo. Un motor recibe un retardo de alarma corregido mientras otro conserva el valor antiguo. Los enclavamientos, diagnósticos y nombres dejan de ser coherentes. Hay que repetir las pruebas porque segmentos aparentemente equivalentes pueden comportarse de forma distinta. El programa crece por duplicación en lugar de hacerlo mediante una arquitectura controlada.",
      s04: "La solución",
      s05: "Separa los datos del dispositivo de su comportamiento. Guarda los comandos, la realimentación, el estado, las alarmas y los parámetros de cada motor en una instancia estructurada. Después aplica un bloque de función reutilizable mediante una interfaz coherente. Esa interfaz se convierte en un contrato: cada instancia recibe los mismos comandos, expone los mismos estados e informa de fallos con la misma estructura de diagnóstico. Un array o colección contiene las instancias de los dispositivos; la configuración define sus diferencias.",
      s07: "La sintaxis es ilustrativa. La idea arquitectónica es que cada motor conserve datos y estado independientes mientras comparte un comportamiento de control probado. Añadir un dispositivo consiste en añadir y configurar una instancia, no en clonar otro segmento.",
      s08: "Nota de ingeniería",
      s09: { title: "La reutilización requiere un comportamiento visible", content: "Un bloque reutilizable no debe convertirse en una caja negra. Utiliza nombres legibles, interfaces explícitas, control de versiones, simulación y salidas de diagnóstico. Valida el impacto en el tiempo de ciclo al procesar arrays grandes. Mantén fuera del modelo genérico los equipos realmente singulares y las funciones de seguridad cuando su comportamiento no encaje con claridad." },
      s10: { title: "Escala mediante configuración", content: "Una corrección realizada en un componente validado puede desplegarse de forma coherente en sus instancias. La puesta en marcha se centra entonces en los parámetros y las condiciones de campo, en lugar de revisar cientos de segmentos casi idénticos." },
      s11: "Ideas clave",
      s12: ["Encapsula el comportamiento repetido en componentes reutilizables.", "Mantén el estado del dispositivo en instancias estructuradas.", "Configura las diferencias en lugar de copiar lógica.", "Expón comandos, realimentación y diagnósticos coherentes.", "Conserva lógica explícita para equipos realmente singulares."],
      s13: "Conclusión",
      s14: "Un programa PLC escalable crece añadiendo instancias de dispositivos bien definidas, no multiplicando segmentos. Los datos estructurados y el comportamiento reutilizable hacen que las correcciones sean coherentes, las pruebas repetibles y los diagnósticos predecibles. La complejidad debe estar dentro de componentes cuidadosamente diseñados, no repartida entre cientos de copias."
    }
  },
  "article-003": {
    title: "¿Qué es IO-Link?", kicker: "Comunicación industrial",
    excerpt: "Los sensores modernos pueden proporcionar mucho más que una señal ON/OFF.",
    coverAlt: "Maestro IO-Link conectado a sensores y actuadores industriales inteligentes.",
    categories: ["Comunicación industrial"],
    sections: {
      s01: "Los sensores modernos pueden proporcionar mucho más que una señal ON/OFF.",
      s02: "IO-Link es un protocolo de comunicación punto a punto normalizado, definido por IEC 61131-9. Permite que sensores y actuadores inteligentes intercambien datos de proceso, diagnósticos y parámetros con un PLC a través de un maestro IO-Link.",
      s03: "A diferencia de un bus de campo, IO-Link puede utilizar cableado estándar de sensores de tres hilos. La instalación sigue siendo similar a la de un sensor digital convencional, pero proporciona información adicional, como el estado del dispositivo, la calidad de la señal y datos de configuración.",
      s04: "¿Por qué utilizar IO-Link?",
      s05: ["Sustitución más rápida de dispositivos mediante la restauración automática de parámetros.", "Diagnóstico remoto y mayor visibilidad para mantenimiento.", "Cableado estándar de sensores sin complejidad adicional de red.", "Menos tiempo de puesta en marcha y diagnóstico de averías."],
      s06: "Arquitectura",
      s07: "PLC\n  |\nPROFINET\n  |\nMaestro IO-Link\n  |-- Sensor fotoeléctrico\n  |-- Sensor de presión\n  |-- Lector RFID\n  `-- Isla de válvulas",
      s08: { title: "IO-Link no es un bus de campo", content: "El PLC se comunica con el maestro IO-Link mediante una red industrial como PROFINET, EtherNet/IP o EtherCAT. El maestro gestiona una conexión punto a punto independiente con cada dispositivo IO-Link." }
    }
  },
  "article-004": {
    title: "Diseño PLC basado en UDT", kicker: "Nota de ingeniería #004",
    excerpt: "Los tipos definidos por el usuario proporcionan un modelo de datos estructurado para los elementos de la máquina y facilitan la comprensión, reutilización, mantenimiento y ampliación del software PLC.",
    coverAlt: "Arquitectura de software PLC basada en UDT que muestra datos de máquina estructurados, bloques de función y elementos físicos de la máquina.",
    categories: ["Arquitectura de software PLC"],
    sections: {
      s01: "A medida que crecen las aplicaciones PLC, gestionar cientos de variables individuales resulta cada vez más difícil.",
      s02: "Los tipos definidos por el usuario (UDT) resuelven este problema al definir estructuras de datos coherentes para los elementos físicos de una máquina.",
      s03: "En lugar de tratar cada señal como una variable aislada, los comandos relacionados, la información de estado y los parámetros pueden representarse como un único objeto de ingeniería.",
      s04: "De señales a objetos",
      s05: "Considera un transportador. Una implementación plana podría contener variables independientes como Conveyor_Start, Conveyor_Stop, Conveyor_Running, Conveyor_Fault, Conveyor_SpeedSetpoint y Conveyor_ActualSpeed.",
      s06: "Estas variables describen el mismo objeto físico, pero su relación solo se expresa mediante el nombre. Un UDT hace explícita esa relación.",
      s08: "Modelo de datos",
      s09: "La máquina puede representarse entonces mediante objetos estructurados:",
      s11: "El modelo de datos del PLC refleja ahora la arquitectura física de la máquina.",
      s12: "Esto facilita la navegación por el software, porque los ingenieros pueden razonar sobre elementos de la máquina en lugar de buscar entre variables sin relación explícita.",
      s13: "UDT y bloques de función",
      s14: "Los UDT definen la estructura de datos. Los bloques de función definen el comportamiento. Mantener separadas estas responsabilidades permite crear una arquitectura sólida.",
      s15: "UDT → Qué datos representan al equipo.",
      s16: "FB → Cómo se comporta el equipo.",
      s17: "Por ejemplo, FB_Conveyor puede trabajar con una interfaz UDT_Conveyor mientras se reutiliza la misma estructura para varios transportadores.",
      s18: "El objetivo no es crear abstracción por sí misma, sino establecer un contrato de software predecible para cada elemento de la máquina. Es un patrón de ingeniería escalable, no la única arquitectura PLC válida.",
      s19: "Arquitectura del sistema",
      s20: "                 OB1\n                  |\n       +----------+----------+\n       |          |          |\n     FC_IO    FB_Conveyor  FB_Pusher\n                  |\n              UDT_System\n                  |\n            Máquina física",
      s21: ["OB1 coordina la ejecución.", "FC_IO aísla el mapeo de las E/S físicas.", "Los bloques de función encapsulan el comportamiento del equipo.", "Los UDT proporcionan el modelo de datos estructurado que conecta la arquitectura del software con la máquina."],
      s22: "Por qué escala",
      s23: "Los datos estructurados aportan varias ventajas de ingeniería:",
      s24: ["Interfaces coherentes", "Navegación más sencilla", "Menor ambigüedad en los nombres", "Bloques de función reutilizables", "Diagnósticos predecibles", "Ampliación más sencilla de los módulos de máquina", "Responsabilidad más clara sobre los datos de proceso"],
      s25: "Al añadir otro transportador o empujador, la arquitectura puede reutilizar el tipo y el comportamiento existentes en lugar de crear otra colección de variables sin relación explícita.",
      s26: "Nota de ingeniería",
      s27: { title: "La estructura de hoy permite la escalabilidad de mañana", content: "Un UDT no es simplemente una forma cómoda de agrupar tags del PLC. Forma parte de la arquitectura del software. Un buen modelo de datos describe la máquina de una manera comprensible tanto para el PLC como para el ingeniero. Cuando el modelo de datos refleja el sistema físico, el software resulta más fácil de diagnosticar, ampliar y mantener." }
    }
  },
  "article-005": {
    title: "Comprender el lazo de corriente industrial de 4–20 mA", kicker: "Nota de ingeniería #005",
    excerpt: "El lazo de corriente de 4–20 mA proporciona una interfaz fiable entre la instrumentación de campo y el sistema de control. Comprender toda la cadena de medición es esencial para la puesta en marcha y el diagnóstico de señales analógicas.",
    coverAlt: "Lazo industrial de 4–20 mA con un transmisor de presión de dos hilos conectado a un módulo de entradas analógicas de una estación S7-1500 y una HMI que muestra el valor de ingeniería.",
    categories: ["Automatización industrial"],
    sections: {
      s01: "El lazo de corriente de 4–20 mA es uno de los métodos más consolidados para transmitir mediciones analógicas de proceso en automatización industrial.",
      s02: "Los transmisores de presión, temperatura, caudal y nivel lo utilizan habitualmente para comunicar una variable de proceso medida a un PLC o DCS. La señal en sí es sencilla. El reto de ingeniería consiste en comprender toda la cadena de medición.",
      s03: "La cadena de medición",
      s04: "Un valor de proceso pasa por varias representaciones antes de llegar al operador.",
      s05: "PROCESO FÍSICO\n      ↓\nTRANSMISOR\n      ↓\n4–20 mA\n      ↓\nENTRADA ANALÓGICA\n      ↓\nVALOR BRUTO DEL PLC\n      ↓\nESCALADO\n      ↓\nVALOR DE INGENIERÍA",
      s06: "Estos valores están relacionados, pero no son lo mismo. Un valor de presión en bar no se transmite directamente por el cable.",
      s07: "El transmisor convierte la medición física en corriente. La entrada analógica convierte esa corriente en un valor numérico disponible para el PLC. Después, el PLC puede escalar ese valor a unidades de ingeniería.",
      s08: "¿Por qué 4–20 mA?",
      s09: ["4 mA representa el valor mínimo calibrado.", "20 mA representa el valor máximo calibrado.", "12 mA corresponde aproximadamente al punto medio de un rango lineal."],
      s10: "Utilizar 4 mA en lugar de 0 mA proporciona un cero vivo. Una medición mínima válida sigue siendo eléctricamente distinguible de una condición anómala en la que desaparece la corriente del lazo. Una lectura próxima a 0 mA indica una condición anómala que requiere diagnóstico; no identifica por sí sola un fallo concreto.",
      s11: "Ejemplo de transmisor de presión",
      s12: "Considera un transmisor de presión configurado para un rango calibrado de 0–20 bar.",
      s14: "El transmisor mide presión. El lazo transporta corriente. La entrada analógica mide esa señal eléctrica. El PLC convierte el valor bruto resultante en el valor de ingeniería utilizado por la aplicación.",
      s15: "Lazo eléctrico",
      s16: "Un lazo habitual con transmisor de dos hilos puede representarse conceptualmente así:",
      s17: "+24 VDC\n   │\n   ▼\nTRANSMISOR DE 2 HILOS\n   │\n   │ 4–20 mA\n   ▼\nCANAL DE ENTRADA ANALÓGICA\n   │\n   ▼\n0 VDC",
      s18: "La señal de 4–20 mA termina en el módulo de entradas analógicas, no directamente en la CPU del PLC. En una estación local S7-1500, el módulo puede estar instalado junto a la CPU como parte de la misma estación.",
      s19: "El módulo analógico realiza la conversión de entrada y pone el valor de proceso resultante a disposición del controlador. La disposición exacta de los bornes depende del módulo, del transmisor y de la configuración del lazo seleccionados.",
      s20: "Diagnóstico de la cadena de medición",
      s21: "Cuando una medición analógica es incorrecta, diagnostica la cadena desde la señal física hacia el software.",
      s22: ["Verifica la alimentación del transmisor.", "Verifica la continuidad del lazo.", "Mide la corriente real del lazo.", "Comprueba la configuración y el rango de medición del transmisor.", "Verifica la configuración de la entrada analógica.", "Inspecciona el valor bruto del PLC.", "Verifica el escalado.", "Compara el valor final de ingeniería con el proceso real."],
      s23: "Corriente del lazo incorrecta\n→ Investiga el transmisor, el cableado, la alimentación o la medición del proceso.\n\nCorriente del lazo correcta + valor bruto del PLC incorrecto\n→ Investiga el hardware o la configuración de la entrada analógica.\n\nValor bruto del PLC correcto + valor de ingeniería incorrecto\n→ Investiga el escalado o el software del PLC.",
      s24: "Nota de ingeniería",
      s25: { title: "Mide el lazo antes de cambiar el software", content: "Un lazo de 4–20 mA no es solo una señal. Es una cadena de medición que conecta el proceso físico con el sistema de automatización. Durante el diagnóstico, identifica el primer punto en el que la medición deja de representar correctamente la realidad." }
    }
  },
  "article-006": {
    title: "Construir arquitecturas PLC escalables", kicker: "Nota de ingeniería #006",
    excerpt: "Un proyecto PLC mantenible se organiza por responsabilidades, no por orden de ejecución. Separa E/S, coordinación, comportamiento de equipos y modelos de datos para que el software crezca sin volverse más difícil de mantener.",
    coverAlt: "Representación técnica de TIA Portal de una arquitectura PLC escalable, organizada en mapeo de E/S, coordinación de proceso, bloques de función de equipos, DB de instancia y datos UDT estructurados.",
    categories: ["Arquitectura de software PLC"],
    sections: {
      s01: "Un programa PLC puede funcionar correctamente y aun así estar mal diseñado. La diferencia suele hacerse visible durante la puesta en marcha, el diagnóstico, las modificaciones o el crecimiento del proyecto.",
      s02: "Una arquitectura PLC escalable asigna una responsabilidad clara a cada parte del proyecto. El objetivo no es crear más bloques, sino facilitar la comprensión, el diagnóstico, la reutilización y la ampliación del sistema.",
      s03: "El problema de diseñar por orden de ejecución",
      s04: "Los programas PLC se ejecutan en un orden definido. Eso no significa que la arquitectura del software deba diseñarse únicamente en torno a ese orden.",
      s05: "OB1\n |\n +-- Segmento 1\n +-- Segmento 2\n +-- Segmento 3\n +-- Segmento 4\n ...\n +-- Segmento 500",
      s06: "Esto puede ejecutarse correctamente, pero el orden de ejecución no explica las responsabilidades. Cuando aumenta la complejidad, los ingenieros necesitan respuestas predecibles sobre el mapeo de E/S, las secuencias, el estado de los equipos, las alarmas y la responsabilidad sobre los datos.",
      s07: "Organizar por responsabilidades",
      s09: "Estos nombres son ejemplos, no convenciones obligatorias de Siemens. El principio arquitectónico es separar las responsabilidades.",
      s10: "OB1 — Coordinación de la ejecución",
      s11: "OB1 es el punto de entrada cíclico de la aplicación PLC. En una arquitectura mantenible, puede mostrar la estructura de ejecución sin convertirse en el lugar donde se implementa todo el comportamiento de la máquina.",
      s12: "Mantener OB1 ligero es un patrón útil, no una regla absoluta que prohíba toda lógica. Un técnico que lo abra debería comprender rápidamente las principales capas de software y su orden de llamada.",
      s13: "Mapeo de E/S",
      s14: "Las E/S físicas representan el hardware, mientras que la lógica de máquina representa el comportamiento. Separarlas reduce el acoplamiento entre la lógica de aplicación y las direcciones físicas.",
      s15: "Entrada física\n%I0.0\n\nRepresentación en la aplicación\nConveyor_1.Sts.SensorPE",
      s16: "La lógica del equipo puede trabajar con SensorPE en lugar de depender repetidamente de %I0.0. La capa de mapeo establece un límite explícito, aclara la navegación y permite localizar mejor los cambios de hardware.",
      s17: "Capa de coordinación",
      s18: "Cada bloque de equipo conoce su comportamiento, pero no necesariamente es responsable de toda la secuencia de producción. Una capa de coordinación puede gestionar los modos de máquina, el estado de secuencia, el flujo de producción, los permisos de alto nivel y las interacciones entre equipos.",
      s19: "Por ejemplo, FB_MachineCtrl puede coordinar FB_Conveyor, FB_Pusher y FB_Weighing sin implementar el comportamiento interno de cada dispositivo. Así se evita que un gran bloque acumule todas las responsabilidades.",
      s20: "Módulos de equipo",
      s21: "El equipo físico suele proporcionar un límite útil para el software. Un bloque de función reutilizable puede encapsular el comportamiento de un transportador, empujador, válvula, bomba, estación de pesaje o interfaz de robot.",
      s22: "FB_Conveyor\n     │\n     ├── Comandos\n     ├── Estado\n     ├── Enclavamientos\n     ├── Estado interno\n     └── Diagnósticos",
      s23: "Varios transportadores pueden reutilizar el mismo comportamiento y mantener datos de instancia independientes. Es un patrón escalable, no una exigencia de que cada objeto físico tenga su propio FB.",
      s24: "Responsabilidad sobre los datos",
      s25: "La arquitectura no se limita a los bloques de programa. Los datos también necesitan un responsable claro. Los DB de instancia contienen datos de instancia asociados a los FB. Los UDT definen tipos de datos coherentes e interfaces estructuradas; no contienen comportamiento.",
      s26: "Los DB globales siguen siendo adecuados para la información realmente compartida por la aplicación. La pregunta de ingeniería no es qué forma de almacenamiento es siempre mejor, sino quién es responsable del dato y qué función lo necesita.",
      s27: "El software debe reflejar la máquina",
      s28: "MÁQUINA                         SOFTWARE\n │                               │\n ├── Conveyor_1                  ├── FB_Conveyor / DB_Conveyor_1\n ├── Conveyor_2                  ├── FB_Conveyor / DB_Conveyor_2\n ├── Pusher_1                    ├── FB_Pusher   / DB_Pusher_1\n └── Weighing_1                  └── FB_Weighing / DB_Weighing_1",
      s29: "Esta correspondencia reduce la interpretación necesaria durante el diagnóstico. Cuando falla Conveyor_2, el ingeniero dispone de un lugar predecible donde investigar su comportamiento y sus datos.",
      s30: "Escalabilidad",
      s31: "La escalabilidad significa que añadir funcionalidad no provoca un crecimiento incontrolado de la complejidad del software. Una arquitectura escalable hace que los cambios habituales sean locales.",
      s32: ["Añadir otro transportador supone principalmente añadir otra instancia de transportador.", "Cambiar el comportamiento del transportador afecta principalmente a la implementación de su equipo.", "Cambiar una dirección de E/S afecta principalmente a la capa de mapeo.", "Cambiar el comportamiento de la secuencia afecta principalmente a la lógica de coordinación."],
      s33: "Estos límites reducen los efectos secundarios no deseados y conectan el comportamiento reutilizable presentado en la Nota de ingeniería #002 con el modelo de datos estructurado de la Nota de ingeniería #004.",
      s34: "Nota de ingeniería",
      s35: { title: "Las responsabilidades claras crean sistemas mantenibles", content: "Una buena arquitectura PLC no consiste en crear más bloques. Cuando el mapeo de E/S, la coordinación, el comportamiento del equipo y la responsabilidad sobre los datos tienen límites predecibles, el proyecto resulta más fácil de comprender, diagnosticar y ampliar. La arquitectura funciona cuando otro ingeniero puede determinar rápidamente dónde corresponde hacer un cambio." }
    }
  },
  "article-007": {
    title: "Bloques de función frente a funciones", kicker: "Nota de ingeniería #007",
    excerpt: "Tanto las FC como los FB pueden ejecutar lógica PLC, pero resuelven problemas arquitectónicos distintos. La diferencia clave es si la responsabilidad necesita un estado propio de cada instancia que persista entre ciclos del PLC.",
    coverAlt: "Comparación de arquitectura de software PLC entre una función sin estado de instancia y un bloque de función con datos de instancia persistentes.",
    categories: ["Arquitectura de software PLC"],
    sections: {
      s01: "Tanto las funciones como los bloques de función pueden ejecutar lógica PLC. La diferencia arquitectónica no es simplemente que la lógica sea sencilla o compleja. La pregunta esencial es si la responsabilidad necesita un estado propio de cada instancia que persista entre ciclos del PLC.",
      s02: "Elegir entre una FC y un FB según la responsabilidad aclara la propiedad del software y permite que los equipos repetidos se comporten de forma independiente sin duplicar su implementación.",
      s03: "Función — Operación sin estado de instancia FB",
      s04: "Una función encaja de forma natural con una operación que no necesita su propio estado de instancia FB. Recibe información, realiza una tarea definida y devuelve o escribe un resultado sin un bloque de datos de instancia asociado.",
      s05: ["Escalado y conversión de unidades.", "Cálculos matemáticos.", "Mapeo de E/S.", "Transformaciones y comparaciones de datos.", "Operaciones auxiliares reutilizables."],
      s06: "ENTRADAS\n   │\n   ▼\n  FC\n   │\n   ▼\nSALIDAS",
      s07: "La misma FC puede llamarse repetidamente con datos distintos. Puede leer o modificar información persistente recibida mediante su interfaz o almacenada en otro lugar, pero esa persistencia no pertenece a la propia función como estado de instancia FB.",
      s08: "Bloque de función — Comportamiento con estado de instancia",
      s09: "Un bloque de función encaja de forma natural cuando una responsabilidad representa un comportamiento que debe recordar su propia condición entre ciclos. Los transportadores, bombas, válvulas, ejes y otros módulos de equipo suelen necesitar estado, temporizadores, enclavamientos y diagnósticos independientes.",
      s10: "                 FB_Conveyor\n        ┌─────────────────────────┐\nCmd ───►│                         │───► Estado\nI/O ───►│ Comportamiento de equipo│───► Salidas\n        │                         │\n        │ Estado interno          │\n        │ Temporizadores          │\n        │ Enclavamientos          │\n        │ Diagnósticos            │\n        └────────────┬────────────┘\n                     │\n                     ▼\n              DB_Conveyor_1\n              DB de instancia",
      s11: "El DB de instancia almacena los datos de esa instancia FB entre ciclos del PLC. Esto permite que una implementación compartida represente varios equipos mientras cada instancia conserva un estado operativo independiente.",
      s12: "Mismo comportamiento, distintas instancias",
      s13: "FB_Conveyor\n   │\n   ├── DB_Conveyor_1 → En marcha\n   ├── DB_Conveyor_2 → Parado\n   └── DB_Conveyor_3 → En fallo",
      s14: "Los tres transportadores reutilizan el mismo comportamiento, pero sus comandos, estados, temporizadores y condiciones de diagnóstico siguen siendo independientes. Se reutiliza la implementación; el estado pertenece a cada instancia.",
      s15: "Estado de instancia",
      s16: "El estado de instancia es la información que pertenece a una instancia concreta de un bloque de función y se conserva entre llamadas. Describe su situación actual o lo que recuerda de ciclos anteriores.",
      s17: ["Estado y modo de funcionamiento actuales.", "Comandos enclavados y condiciones anteriores de las señales.", "Progreso de temporizadores y secuencias.", "Estado de enclavamientos, fallos y diagnósticos.", "Configuración específica de instancia cuando corresponde al equipo."],
      s18: "Las variables estáticas forman parte de los datos de instancia FB y pueden conservar esta información entre llamadas. Sin embargo, no todo valor persistente pertenece a un DB de instancia: los datos realmente compartidos o bajo responsabilidad externa deben permanecer con su responsable arquitectónico adecuado.",
      s19: "Guía de decisión",
      s20: "¿La responsabilidad necesita\nestado propio de instancia?\n        │\n   ┌────┴────┐\n   │         │\n  NO        SÍ\n   │         │\n   ▼         ▼\n  FC         FB",
      s21: "Es un criterio práctico, no una regla absoluta. Una operación sin estado de instancia propio suele apuntar a una FC. Un comportamiento reutilizable que debe conservar el estado de cada instancia suele apuntar a un FB. El tamaño del bloque, por sí solo, no es un criterio de selección sólido.",
      s22: "Criterios de decisión incorrectos",
      s23: ["Utilizar una FC porque la lógica es corta.", "Utilizar un FB porque la lógica es compleja.", "Utilizar un FB para cada dispositivo físico.", "Utilizar una FC siempre que se puedan calcular las salidas."],
      s24: "Estos atajos confunden el tamaño de la implementación con la responsabilidad arquitectónica. Una decisión mejor considera la responsabilidad sobre los datos, el ciclo de vida, la persistencia, la reutilización y la necesidad de que coexistan varias instancias independientes.",
      s25: "Ejemplo — Escalado",
      s26: "Valor bruto\n    │\n    ▼\n FC_Scale\n    │\n    ▼\nValor de ingeniería",
      s27: "El escalado transforma un valor de entrada a unidades de ingeniería según unos límites proporcionados. Cuando la operación no necesita conservar un historial propio de instancia, una FC es una candidata natural.",
      s28: "Ejemplo — Transportador",
      s29: ["Recordar si el transportador está arrancando, en marcha, deteniéndose o en fallo.", "Mantener temporización e historial de flancos independientes.", "Evaluar enclavamientos y diagnósticos específicos de instancia.", "Exponer comandos y estado mediante una interfaz de equipo coherente."],
      s30: "Un comportamiento de transportador con estas responsabilidades es un candidato natural a FB. Varios transportadores pueden utilizar el mismo bloque mientras sus DB de instancia conservan estados separados.",
      s31: "Nota de ingeniería",
      s32: { title: "Elige los bloques por su responsabilidad, no por su tamaño", content: "Utiliza una FC cuando la responsabilidad sea una operación sin estado de instancia FB propio. Utiliza un FB cuando sea un comportamiento reutilizable que deba recordar un estado independiente por instancia. Esta distinción mantiene explícitas la persistencia, la responsabilidad sobre los datos y la reutilización a medida que crece la aplicación PLC." }
    }
  },
  "article-008": {
    title: "DB global frente a DB de instancia", kicker: "ARQUITECTURA DE SOFTWARE PLC",
    excerpt: "Asignar la responsabilidad sobre los datos según su función, no por comodidad.",
    coverAlt: "Puesto de ingeniería industrial oscuro que muestra una arquitectura PLC Siemens con datos globales compartidos y varias instancias de bloques de función con datos de instancia independientes.",
    categories: ["Arquitectura de software PLC"],
    sections: {
      s01: "En un proyecto PLC Siemens, tanto los DB globales como los DB de instancia almacenan datos. Sin embargo, representan dos decisiones arquitectónicas muy diferentes.",
      s02: "La pregunta importante no es:", s03: "«¿Dónde puedo guardar esta variable?»", s04: "Es:", s05: "«¿Quién es responsable de este dato?»",
      s06: "Esta distinción cobra cada vez más importancia a medida que crece un proyecto PLC.",
      s07: "DB global",
      s08: "Un bloque de datos global existe independientemente de una instancia concreta de bloque de función. Es adecuado para datos que realmente pertenecen a un contexto más amplio del sistema, como información de producción, recetas, estado de línea o configuración del sistema.",
      s10: "Varias partes del programa pueden necesitar legítimamente acceder a esta información. El DB representa datos compartidos del sistema.",
      s11: "DB de instancia",
      s12: "Un DB de instancia pertenece a una instancia FB concreta. Así, el mismo bloque de función puede reutilizarse para varias instancias de equipos mientras cada una mantiene su propio estado.",
      s14: "Cada transportador ejecuta el mismo comportamiento, pero cada instancia mantiene sus propios datos.",
      s15: "Entre los datos de instancia habituales pueden estar:",
      s16: ["Running", "Fault", "SpeedFeedback", "Timers", "InternalState", "Diagnostics"],
      s17: "Estos valores pertenecen al objeto transportador, no a toda la aplicación PLC.",
      s18: "La diferencia arquitectónica",
      s19: "DB GLOBAL\n     │\n     └── Información compartida del sistema\n              │\n      ┌───────┼───────┐\n      ▼       ▼       ▼\n     FB_A    FB_B    FB_C\n\n\nDATOS DE INSTANCIA\n\n FB_Conveyor\n      │\n ┌────┼────┐\n ▼    ▼    ▼\nC01  C02  C03\n │    │    │\nDB01 DB02 DB03",
      s20: "Un DB global establece una responsabilidad compartida sobre los datos. Los datos de instancia establecen una responsabilidad local asociada a una instancia FB. Esta distinción afecta al acoplamiento, la reutilización, el diagnóstico y la mantenibilidad.",
      s21: "Un error habitual",
      s22: "Un proyecto puede empezar almacenando el estado del equipo en grandes DB globales porque resulta fácil acceder a los datos.",
      s24: "Técnicamente, esto puede funcionar.",
      s25: "Sin embargo, desde el punto de vista arquitectónico, puede exponer el estado interno del equipo al resto de la aplicación y hacer que lógica no relacionada dependa de detalles de implementación. Cuando crece la máquina, esas dependencias se vuelven más difíciles de comprender y modificar con seguridad.",
      s26: "Un criterio de decisión mejor",
      s27: "Utiliza un DB de instancia o datos de instancia FB cuando la información pertenezca al estado interno o al comportamiento de una instancia de equipo.",
      s28: "Utiliza un DB global cuando la información pertenezca realmente al conjunto de la aplicación y necesite una responsabilidad compartida.",
      s29: "El objetivo no es eliminar los DB globales, sino asignar un responsable claro a cada dato.",
      s30: { title: "La responsabilidad sobre los datos forma parte de la arquitectura PLC.", content: "Almacena los datos según la responsabilidad a la que pertenecen, no en el DB al que resulte más fácil acceder." }
    }
  },
  "article-034": {
    "kicker": "Ingeniería en la práctica",
    "title": "Cuando OPC UA conecta pero el SCADA no actualiza",
    "excerpt": "Una conexión en verde no demuestra que el dato de pantalla esté al día.",
    "coverAlt": "Red industrial representada en el entorno de prácticas",
    "categories": [
      "Redes industriales"
    ],
    "sections": {
      "s01": "En este caso simulado, el valor en el PLC sigue cambiando mientras el SCADA se queda congelado. La primera decisión es dónde mirar, no qué reiniciar.",
      "s02": "Qué comparar",
      "s03": "Separa el recorrido en tres observaciones: valor en el PLC, lectura directa del nodo OPC UA y avisos de cambio que llegan al cliente. Si la lectura es reciente pero no llegan avisos, mira la suscripción. Si los avisos llegan y la pantalla no cambia, revisa el vínculo del tag y su actualización en el SCADA."
    }
  },
  "article-035": {
    "kicker": "Ingeniería en la práctica",
    "title": "Se para la cinta: busca el primer cambio",
    "excerpt": "Lee la secuencia antes de culpar a la última alarma de la pantalla.",
    "coverAlt": "Línea transportadora del entorno de fábrica automatizada",
    "categories": [
      "Automatización industrial"
    ],
    "sections": {
      "s01": "Un atasco puede dejar varias alarmas activas después de parar la cinta. Son pistas útiles, pero no todas explican qué ocurrió primero.",
      "s02": "Qué comparar",
      "s03": "En la simulación, compara el último paso válido con la primera confirmación esperada que no llegó. Lee juntos el estado del sensor y el paso de secuencia: la última alarma puede describir la consecuencia, no la causa."
    }
  },
  "article-036": {
    "kicker": "Ingeniería en la práctica",
    "title": "La presión va con retraso: ¿dónde empieza?",
    "excerpt": "Compara la lectura sin filtrar con la que realmente usa el control.",
    "coverAlt": "Equipos de medida del entorno de instrumentación de campo",
    "categories": [
      "Instrumentación"
    ],
    "sections": {
      "s01": "Dos lecturas pueden coincidir cuando la presión se estabiliza y no coincidir durante el cambio. Esa diferencia es la pista principal del ejercicio.",
      "s02": "Qué comparar",
      "s03": "Lee en la misma línea temporal la referencia, la entrada escalada del PLC y el valor procesado. Si las dos primeras siguen el cambio a la vez y solo se retrasa el valor procesado, mira ese tratamiento antes de atribuir el retardo al transmisor."
    }
  },
  "article-037": {
    "kicker": "Ingeniería en la práctica",
    "title": "La red industrial está en línea. ¿El dato es reciente?",
    "excerpt": "Distingue conectividad, recepción del dato y actualización en pantalla.",
    "coverAlt": "Entorno simulado de comunicaciones y redes industriales",
    "categories": [
      "Redes industriales"
    ],
    "sections": {
      "s01": "Un equipo accesible y un valor que se actualiza en la aplicación son cosas distintas. Esa distinción sirve de punto de partida para las prácticas de redes.",
      "s02": "Qué comparar",
      "s03": "Dibuja el recorrido desde quien produce el dato hasta quien lo muestra. En cada caso simulado elige una observación por tramo: valor de origen, dato en el cliente y pantalla. Busca dónde dejan de coincidir, en lugar de empezar por el nombre del protocolo."
    }
  },
  "article-038": {
    "kicker": "Ingeniería en la práctica",
    "title": "Del esquema eléctrico a la confirmación que falta",
    "excerpt": "Una orden en el PLC no demuestra que el circuito eléctrico haya respondido.",
    "coverAlt": "Entorno de práctica de sistemas eléctricos industriales",
    "categories": [
      "Sistemas eléctricos"
    ],
    "sections": {
      "s01": "Un fallo eléctrico puede parecer de software cuando la secuencia se limita a esperar una condición que nunca llega.",
      "s02": "Qué comparar",
      "s03": "Usa el esquema simulado para seguir la orden, la protección o el enclavamiento pertinente y la señal de retorno. Compara lo esperado en cada punto con las evidencias del ejercicio. El objetivo es acotar el tramo, no intervenir en un equipo real."
    }
  },
  "article-039": {
    "kicker": "Ingeniería en la práctica",
    "title": "Célula de inspección: separa el resultado de la secuencia",
    "excerpt": "Sigue cuándo se detecta, se inspecciona y se da por terminada la pieza.",
    "coverAlt": "Vista 3D de la célula de inspección con cámara y cinta",
    "categories": [
      "Simulación 3D"
    ],
    "sections": {
      "s01": "Un resultado OK o NOK informa de la inspección. Por sí solo no demuestra que la máquina haya terminado el ciclo de la pieza.",
      "s02": "Qué comparar",
      "s03": "En el simulador 3D, compara en PLC Watch la detección de pieza, el resultado de visión y la confirmación de fin de ciclo. Si llega el resultado pero el ciclo se para, la siguiente pregunta es qué paso o confirmación falta."
    }
  },
  "article-040": {
    "kicker": "Ingeniería en la práctica",
    "title": "Cobot de paletizado: ordenar vacío no es confirmarlo",
    "excerpt": "Avanza por la secuencia grabada y contrasta la orden con la confirmación.",
    "coverAlt": "Vista 3D de una célula de paletizado con cobot y cinta",
    "categories": [
      "Simulación 3D"
    ],
    "sections": {
      "s01": "Una orden a la pinza y un agarre confirmado son eventos distintos. La secuencia grabada permite detenerte antes y después de esa transición.",
      "s02": "Qué comparar",
      "s03": "Pausa la reproducción y compara el paso de programa, el movimiento observado y el retorno de vacío. Si la traza no confirma una señal, anótala como desconocida en vez de interpretar una indicación neutra como OFF. Esto es una reproducción, no un control del robot real."
    }
  }
};
