# Propuesta y análisis de la placa

## Decisiones

- **Una sola fuente de datos.** `contenido/placa.mjs` y los `guia.json` alimentan el sitio, el simulador y el PDF.
- **Los ejemplos son una biblioteca de Arduino.** Aparecen ordenados en *Archivo, Ejemplos, KitSoldadura*.
- **El simulador ejecuta el `.hex` real.** Emula el ATmega328P y la electrónica alrededor, sin servidor ni instalación.
- **Ruta de trabajo:** simular, cargar en la placa y marcar las dos validaciones en la página del ejemplo.

## Verificado en la PCB final (`PCB_PCB1_2026-12-31.pdf`)

- J1: tornillo superior a GND (−) e inferior a +5V_M (+), igual que la serigrafía.
- D1: el cátodo (banda) va a +5V_M; Q1 y los conectores de servo coinciden con el esquemático.
- J12: las etiquetas G, A7 y 5V ya corresponden a sus pines. En la vista previa anterior estaban corridas.

## Hallazgos por revisar

1. **BOM de EasyEDA:** no incluye las dos tiras hembra de 15 pines del Nano ni los tres puentes. Sí estaban en `BOM_Nano_v6_LCSC.csv`.
2. **«Batería 5V» en J1:** cuatro pilas alcalinas nuevas pasan de 6 V. Conviene cambiar el texto por «Fuente 5V» en una próxima versión.
3. **J1 no tiene protección contra polaridad invertida.** Un error de conexión puede dañar C3 y los servos.
4. **LED6:** es rojo en el BOM final y verde en el de v6. El manual sigue el final.
5. **J4 (relé):** su orden es 5V, G, señal; el de los sensores es 5V, señal, G. Es fácil confundirlos.
6. **LDR:** J8 no trae la resistencia del divisor. Un LDR suelto necesita una externa; un módulo LDR funciona directo.
7. **Q1:** con unos 16 mA de base conviene limitar el motor a unos 200 mA.

## Pines compartidos

Bluetooth con SW1 y SW3 (D2, D3); microSD con servo 2 (D10), motor (D11), DIP 2 (D12) y LED4 (D13).

## Límites del simulador

No detecta soldaduras frías, cables flojos, caídas de tensión ni consumo excesivo. El motor, los servos y el ruido de los sensores son aproximaciones. No simula el segundo puerto I2C (J5) con módulos propios.
