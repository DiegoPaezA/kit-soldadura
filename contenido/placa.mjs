// Fuente unica de datos de la placa. Coordenadas: 1932 unidades = 100 mm,
// tomadas de Placa_Kit_V1_vista_serigrafia.png. Valores: BOM_Board1 del 31-12-2026.
export const ZONAS = {
  salidas: { nombre: 'Salidas LED', color: '#9A6700' },
  entradas: { nombre: 'Entradas', color: '#1F5FA6' },
  sensores: { nombre: 'Sensores y relé', color: '#23773F' },
  i2c: { nombre: 'Pantalla I2C', color: '#6D45A3' },
  potencia: { nombre: 'Potencia', color: '#B3261E' },
  datos: { nombre: 'Datos', color: '#0B7480' },
  control: { nombre: 'Control', color: '#3B4A45' }
};

const c = (id, tipo, zona, g, nombre, valor, texto, extra = {}) => ({ id, tipo, zona, ...g, nombre, valor, texto, ...extra });
const v = (x, y1, y2) => ({ x, y: (y1 + y2) / 2, l: y2 - y1, vert: true });
const h = (y, x1, x2) => ({ x: (x1 + x2) / 2, y, l: x2 - x1, vert: false });
const p = (x, y) => ({ x, y });
// Tiras: x,y del pin 1; dx,dy hacia el siguiente.
const t = (x, y, dx, dy, pines) => ({ x, y, dx, dy, pines });

export const COMPONENTES = [
  c('U1', 'nano', 'control', p(989, 418), 'Arduino Nano', 'ATmega328P, 5 V y 16 MHz', 'Ejecuta el programa y alimenta la parte lógica de la placa desde el USB. Va en dos tiras hembra de 15 pines, con el USB hacia el borde superior.'),
  c('LED6', 'led', 'control', p(648, 135), 'Indicador del Nano', 'LED de 5 mm', 'Encendido: hay 5 V del USB en la parte lógica.'),
  c('R21', 'res', 'control', v(670, 240, 443), 'Resistencia de LED6', '1 kΩ', 'Limita la corriente de LED6 a unos 3 mA.'),
  c('C2', 'cap', 'control', p(660, 614), 'Desacople del Nano', '100 nF', 'Absorbe ruido rápido entre 5 V y GND, cerca del Nano.'),

  c('JP1', 'jp', 'salidas', t(678, 995, 49, 0, 2), 'Puente de LED1', 'Conector de 2 pines', 'Está en serie con LED1. Puesto: LED1 funciona. Retirado: puedes conectar allí un multímetro y medir la corriente.', { pin: 'D4' }),
  ...[[1, 678, 657, 'D4', 'D4'], [2, 827, 806, 'D5', 'D5, con PWM'], [3, 972, 952, 'D6', 'D6, con PWM'], [4, 1134, 1113, 'D13', 'D13'], [5, 1315, 1295, 'A0', 'A0 como salida digital']].flatMap(([n, xr, xl, pin, d]) => [
    c('R' + (n + 5), 'res', 'salidas', v(xr, 1040, 1243), 'Resistencia de LED' + n, '330 Ω', `Limita la corriente de LED${n} a unos 9 mA.`, { pin }),
    c('LED' + n, 'led', 'salidas', p(xl, 1348), 'LED' + n, 'LED rojo de 5 mm', `Se controla desde ${d}. HIGH lo enciende.` + (n === 1 ? ' Necesita JP1.' : n === 4 ? ' Comparte pin con el reloj de la microSD, así que parpadea al usarla.' : ''), { pin })
  ]),

  c('SW1', 'sw', 'entradas', p(599, 1836), 'Pulsador 1', '6 × 6 mm', 'LOW al presionar. D2 admite interrupciones. No lo uses con el Bluetooth conectado.', { pin: 'D2' }),
  c('R2', 'res', 'entradas', v(587, 1460, 1658), 'Pull-up de SW1', '10 kΩ', 'Mantiene D2 en HIGH mientras SW1 está suelto.', { pin: 'D2' }),
  c('R18', 'res', 'entradas', v(707, 1458, 1660), 'Protección de SW1', '1 kΩ', 'En serie con SW1: evita un cortocircuito si D2 queda como salida o si el Bluetooth transmite.', { pin: 'D2' }),
  c('SW3', 'sw', 'entradas', p(822, 1836), 'Pulsador 2', '6 × 6 mm', 'LOW al presionar. D3 admite interrupciones. No lo uses con el Bluetooth conectado.', { pin: 'D3' }),
  c('R1', 'res', 'entradas', v(832, 1460, 1658), 'Pull-up de SW3', '10 kΩ', 'Mantiene D3 en HIGH mientras SW3 está suelto.', { pin: 'D3' }),
  c('R19', 'res', 'entradas', v(975, 1458, 1660), 'Protección de SW3', '1 kΩ', 'En serie con SW3: protege D3.', { pin: 'D3' }),
  c('SW4', 'sw', 'entradas', p(1036, 1836), 'Pulsador 3', '6 × 6 mm', 'LOW al presionar. Es el botón más libre: no comparte pin con ningún módulo.', { pin: 'D7' }),
  c('R3', 'res', 'entradas', v(1090, 1460, 1658), 'Pull-up de SW4', '10 kΩ', 'Mantiene D7 en HIGH mientras SW4 está suelto.', { pin: 'D7' }),
  c('SW2', 'dip', 'entradas', p(1232, 1804), 'DIP switch', '2 posiciones', 'ON equivale a LOW. DIP 1 va a D8 y DIP 2 a D12. Con la microSD, DIP 2 debe quedar en OFF.', { pin: 'D8 y D12' }),
  c('R4', 'res', 'entradas', v(1191, 1460, 1658), 'Pull-up de DIP 1', '10 kΩ', 'Mantiene D8 en HIGH con DIP 1 en OFF.', { pin: 'D8' }),
  c('R5', 'res', 'entradas', v(1274, 1460, 1658), 'Pull-up de DIP 2', '10 kΩ', 'Mantiene D12 en HIGH con DIP 2 en OFF.', { pin: 'D12' }),
  c('R11', 'pot', 'entradas', p(185, 1588), 'Potenciómetro', '10 kΩ', 'Entrega entre 0 y 5 V. A6 solo admite analogRead().', { pin: 'A6' }),
  c('C1', 'cap', 'entradas', p(378, 1534), 'Filtro del potenciómetro', '100 nF', 'Suaviza la lectura de A6.', { pin: 'A6' }),

  c('J8', 'tira', 'sensores', t(81, 761, 0, -49, ['5V', 'S1', 'G']), 'Sensor 1', 'Conector de 3 pines', 'Sensor analógico o digital. Pasa por R14 y llega a A2. Con el HC-SR04 lleva 5 V, GND y TRIG.', { pin: 'A2' }),
  c('R14', 'res', 'sensores', h(693, 222, 426), 'Serie de Sensor 1', '1 kΩ', 'Protege A2 y forma el filtro junto con C7.', { pin: 'A2' }),
  c('C7', 'cap', 'sensores', p(511, 592), 'Filtro de Sensor 1', '100 nF', 'Con JP2 puesto forma un filtro pasabajos de 1,6 kHz.', { pin: 'A2' }),
  c('JP2', 'jp', 'sensores', t(498, 693, 49, 0, 2), 'Filtro de Sensor 1', 'Conector de 2 pines', 'Puesto: sensores analógicos. Retirado: señales digitales como DHT11 o HC-SR04.', { pin: 'A2' }),
  c('C5', 'cap', 'sensores', p(250, 798), 'Desacople de sensores', '100 nF', 'Estabiliza los 5 V junto a J8.'),
  c('J9', 'tira', 'sensores', t(81, 963, 0, -49, ['5V', 'S2', 'G']), 'Sensor 2', 'Conector de 3 pines', 'Sensor analógico o digital. Pasa por R15 y llega a A3. Con el HC-SR04 recibe ECHO.', { pin: 'A3' }),
  c('R15', 'res', 'sensores', h(909, 220, 424), 'Serie de Sensor 2', '1 kΩ', 'Protege A3 y forma el filtro junto con C8.', { pin: 'A3' }),
  c('C8', 'cap', 'sensores', p(511, 813), 'Filtro de Sensor 2', '100 nF', 'Con JP3 puesto forma un filtro pasabajos de 1,6 kHz.', { pin: 'A3' }),
  c('JP3', 'jp', 'sensores', t(493, 911, 49, 0, 2), 'Filtro de Sensor 2', 'Conector de 2 pines', 'Puesto: sensores analógicos. Retirado: señales digitales como DHT11 o HC-SR04.', { pin: 'A3' }),
  c('C6', 'cap', 'sensores', p(250, 1014), 'Desacople de sensores', '100 nF', 'Estabiliza los 5 V junto a J9.'),
  c('J12', 'tira', 'sensores', t(81, 1181, 0, -49, ['5V', 'A7', 'G']), 'Sensor 3', 'Conector de 3 pines', 'Solo sensores analógicos: A7 no admite digitalRead(). No tiene resistencia ni filtro.', { pin: 'A7' }),
  c('C9', 'cap', 'sensores', p(250, 1129), 'Desacople de sensores', '100 nF', 'Estabiliza los 5 V junto a J12.'),
  c('J4', 'tira', 'sensores', t(81, 568, 0, -49, ['5V', 'G', 'A1']), 'Relé', 'Conector de 3 pines', 'Para un módulo relé de 5 V. Atención: aquí el orden es 5V, G y A1, distinto al de los sensores.', { pin: 'A1' }),

  c('J3', 'tira', 'i2c', t(81, 363, 0, -49, ['G', '5V', 'SDA', 'SCL']), 'LCD I2C', 'Conector de 4 pines', 'Para una pantalla LCD 16x2 con adaptador I2C.', { pin: 'A4 y A5' }),
  c('J5', 'tira', 'i2c', t(218, 74, 49, 0, ['G', '5V', 'DA', 'CL']), 'Segundo puerto I2C', 'Conector de 4 pines', 'Está unido al mismo bus que J3. Sirve para otro módulo I2C con distinta dirección.', { pin: 'A4 y A5' }),

  c('J1', 'bornera', 'potencia', p(1840, 261), 'Fuente externa', 'Bornera de 2 tornillos', 'Entrada de 5 V como máximo para motor y servos. El tornillo superior es − y el inferior es +. No tiene protección contra polaridad invertida: comprueba tu fuente con un multímetro.', { signos: ['−', '+'] }),
  c('LED7', 'led', 'potencia', p(1626, 126), 'Indicador de fuente', 'LED rojo de 5 mm', 'Encendido: hay tensión en J1.'),
  c('R22', 'res', 'potencia', v(1325, 270, 473), 'Resistencia de LED7', '1 kΩ', 'Limita la corriente de LED7 a unos 3 mA.'),
  c('C3', 'elec', 'potencia', p(1348, 157), 'Reserva de energía', '470 µF', 'Cubre los picos de corriente de motor y servos. Tiene polaridad.', { r: 62 }),
  c('J2', 'bornera', 'potencia', p(1840, 523), 'Motor DC', 'Bornera de 2 tornillos', 'Motor pequeño de 5 V. Si gira al revés, intercambia sus cables.', { pin: 'D11' }),
  c('Q1', 'to92', 'potencia', p(1566, 478), 'Transistor del motor', 'PN2222A, NPN', 'Interruptor electrónico: D11 controla la corriente del motor. Úsalo con motores de unos 200 mA o menos.', { pin: 'D11' }),
  c('D1', 'diodo', 'potencia', h(349, 1487, 1655), 'Diodo de protección', '1N5819', 'Descarga el pico de tensión del motor al apagarse. La banda debe coincidir con la del dibujo.'),
  c('C4', 'cap', 'potencia', p(1565, 258), 'Filtro del motor', '100 nF', 'Reduce el ruido eléctrico de las escobillas.'),
  c('R13', 'res', 'potencia', h(565, 1243, 1447), 'Base de Q1', '270 Ω', 'Lleva unos 16 mA de D11 a la base del transistor.', { pin: 'D11' }),
  c('R12', 'res', 'potencia', h(656, 1243, 1447), 'Reposo de Q1', '10 kΩ', 'Mantiene el motor apagado mientras el Nano arranca.', { pin: 'D11' }),
  c('J10', 'tira', 'potencia', t(1723, 718, 49, 0, ['S', '+', 'G']), 'Servo 1', 'Conector de 3 pines', 'El pin + viene de J1, no del USB.', { pin: 'D9' }),
  c('J11', 'tira', 'potencia', t(1723, 837, 49, 0, ['S', '+', 'G']), 'Servo 2', 'Conector de 3 pines', 'El pin + viene de J1. Comparte D10 con la microSD.', { pin: 'D10' }),

  c('J14', 'tira', 'datos', t(1870, 1276, 0, -49, ['G', '5V', 'DO', 'DI', 'CK', 'CS']), 'microSD', 'Conector de 6 pines', 'Módulo con regulador y adaptador de nivel para 5 V. Usa D10, D11, D12 y D13.', { pin: 'D10 a D13' }),
  c('R20', 'res', 'datos', h(1051, 1525, 1728), 'Serie de MISO', '470 Ω', 'Protege la salida de la microSD si DIP 2 queda en ON.', { pin: 'D12' }),
  c('C10', 'elec', 'datos', p(1630, 1196), 'Reserva de la microSD', '47 µF', 'Cubre los picos de consumo al escribir. Tiene polaridad.', { r: 49 }),
  c('J13', 'tira', 'datos', t(1595, 1488, 49, 0, ['5V', 'G', 'TX', 'RX']), 'Bluetooth', 'Conector de 4 pines', 'Para HC-05 o HC-06. Une cada pin con el del mismo nombre: la placa ya hace el cruce.', { pin: 'D2 y D3' }),
  c('R16', 'res', 'datos', h(1633, 1565, 1768), 'Divisor de RXD', '1 kΩ', 'Con R17 baja los 5 V de D3 a 3,3 V.', { pin: 'D3' }),
  c('R17', 'res', 'datos', h(1711, 1565, 1768), 'Divisor de RXD', '2 kΩ', 'Con R16 baja los 5 V de D3 a 3,3 V.', { pin: 'D3' })
];

export const TITULOS = [
  ['I2C', 493, 86], ['SENSORES', 367, 490], ['SALIDAS', 1275, 935], ['POTENCIA', 1440, 66], ['SERVOS', 1522, 794],
  ['ENTRADAS', 337, 1802], ['DATOS', 1660, 1402]
];
export const CONTORNOS = [
  'M15 436H587V1234H15Z', 'M587 869H1416V1910H15V1437H587Z',
  'M1916 135V45a30 30 0 0 0-30-30H1208a30 30 0 0 0-30 30V846H1449V919H1916V657', 'M1487 952H1916V1742H1487Z'
];

// Mapa de pines del Nano en la placa.
export const PINES = [
  ['D0, D1', 'USB', 'Libres en la placa; los usa la carga de programas.'],
  ['D2', 'SW1 o Bluetooth (TX del módulo)', 'Interrupción externa.'],
  ['D3', 'SW3 o Bluetooth (RX del módulo)', 'Interrupción externa.'],
  ['D4', 'LED1', 'A través de JP1.'],
  ['D5', 'LED2', 'PWM.'],
  ['D6', 'LED3', 'PWM.'],
  ['D7', 'SW4', 'Exclusivo.'],
  ['D8', 'DIP 1', 'Exclusivo.'],
  ['D9', 'Servo 1 (J10)', 'La biblioteca Servo desactiva el PWM en D9 y D10.'],
  ['D10', 'Servo 2 (J11) o microSD (CS)', 'No se usan a la vez.'],
  ['D11', 'Motor (J2) o microSD (DI)', 'PWM. No se usan a la vez.'],
  ['D12', 'DIP 2 o microSD (DO)', 'DIP 2 en OFF con la microSD.'],
  ['D13', 'LED4 o microSD (CK)', 'LED4 parpadea con el reloj.'],
  ['A0', 'LED5', 'Salida digital.'],
  ['A1', 'Relé (J4)', 'Salida digital.'],
  ['A2', 'Sensor 1 (J8)', 'Filtro con JP2.'],
  ['A3', 'Sensor 2 (J9)', 'Filtro con JP3.'],
  ['A4, A5', 'I2C: SDA y SCL (J3 y J5)', 'Bus compartido.'],
  ['A6', 'Potenciómetro (R11)', 'Solo analogRead().'],
  ['A7', 'Sensor 3 (J12)', 'Solo analogRead().']
];

// Planificador: que pines ocupa cada elemento y que exige.
export const USOS = [
  { id: 'botones', nombre: 'SW1 y SW3', pines: ['D2', 'D3'] },
  { id: 'dip2', nombre: 'DIP 2', pines: ['D12'] },
  { id: 'led4', nombre: 'LED4', pines: ['D13'] },
  { id: 'lcd', nombre: 'LCD I2C en J3', pines: ['A4', 'A5'], sim: { j3: 'lcd' } },
  { id: 'analogico', nombre: 'Sensor analógico en J8', pines: ['A2'], sim: { j8: 'ldr' }, pide: ['Pon JP2.'] },
  { id: 'dht', nombre: 'DHT11 en J9', pines: ['A3'], sim: { j9: 'dht11', jp3: false }, pide: ['Retira JP3.'] },
  { id: 'sr04', nombre: 'HC-SR04 en J8 y J9', pines: ['A2', 'A3'], sim: { j8: 'hcsr04', j9: 'eco', jp2: false, jp3: false }, pide: ['Retira JP2 y JP3.'] },
  { id: 'suelo', nombre: 'Sensor analógico en J12', pines: ['A7'], sim: { j12: 'suelo' } },
  { id: 'rele', nombre: 'Relé en J4', pines: ['A1'], sim: { j4: 'rele' } },
  { id: 'servo1', nombre: 'Servo en J10', pines: ['D9'], sim: { j10: 'servo', fuente: true }, fuente: true },
  { id: 'servo2', nombre: 'Servo en J11', pines: ['D10'], sim: { j11: 'servo', fuente: true }, fuente: true },
  { id: 'motor', nombre: 'Motor DC en J2', pines: ['D11'], sim: { j2: 'motor', fuente: true }, fuente: true },
  { id: 'bluetooth', nombre: 'Bluetooth en J13', pines: ['D2', 'D3'], sim: { j13: 'bluetooth' }, pide: ['No presiones SW1 ni SW3.'] },
  { id: 'microsd', nombre: 'microSD en J14', pines: ['D10', 'D11', 'D12', 'D13'], sim: { j14: 'microsd' }, pide: ['Deja DIP 2 en OFF.'] }
];

export const CATEGORIAS = {
  '00_Diagnostico': ['Diagnóstico', 'control', 'La primera prueba después de soldar.'],
  '01_Salidas_LED': ['Salidas LED', 'salidas', 'Encender, repetir y regular luz.'],
  '02_Entradas_Digitales': ['Entradas digitales', 'entradas', 'Pulsadores, DIP switch e interrupciones.'],
  '03_Entrada_Analogica': ['Entrada analógica', 'entradas', 'Potenciómetro y conversión a voltaje.'],
  '04_Sensores': ['Sensores', 'sensores', 'Luz, temperatura, humedad y distancia.'],
  '05_Pantalla_I2C': ['Pantalla I2C', 'i2c', 'Mensajes y datos en el LCD.'],
  '06_Actuadores': ['Actuadores', 'potencia', 'Servos, motor DC y relé.'],
  '07_Comunicacion': ['Comunicación', 'datos', 'USB, Bluetooth y microSD.'],
  '08_Proyectos': ['Proyectos', 'control', 'Varios módulos trabajando juntos.']
};
