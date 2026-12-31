/*
  DIP switch como selector de modo.
  Dos interruptores dan cuatro combinaciones. En ON la entrada lee LOW.
*/
const byte DIP1 = 8;
const byte DIP2 = 12;
const byte LEDS[] = {4, 5, 6, 13, A0};

byte leerModo() {
  bool uno = digitalRead(DIP1) == LOW;
  bool dos = digitalRead(DIP2) == LOW;
  return dos * 2 + uno;          // 0, 1, 2 o 3
}

void todos(bool estado) {
  for (byte i = 0; i < 5; i++) digitalWrite(LEDS[i], estado);
}

void setup() {
  Serial.begin(9600);
  pinMode(DIP1, INPUT);
  pinMode(DIP2, INPUT);
  for (byte i = 0; i < 5; i++) pinMode(LEDS[i], OUTPUT);
}

void loop() {
  static byte modoAnterior = 255;
  byte modo = leerModo();
  if (modo != modoAnterior) {
    Serial.print(F("Modo "));
    Serial.println(modo);
    modoAnterior = modo;
  }

  bool medioSegundo = (millis() / 500) % 2;
  switch (modo) {
    case 0: todos(LOW); break;                       // apagado
    case 1: todos(HIGH); break;                      // encendido
    case 2: todos(medioSegundo); break;              // parpadeo
    case 3:                                          // alternado
      for (byte i = 0; i < 5; i++) digitalWrite(LEDS[i], (i % 2) == medioSegundo);
      break;
  }
}
