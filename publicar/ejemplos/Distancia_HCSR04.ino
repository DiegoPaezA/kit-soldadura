/*
  Distancia con HC-SR04 repartido entre J8 y J9.
  J8: 5V, G y TRIG en S1 (A2).   J9: ECHO en S2 (A3).
  IMPORTANTE: retira JP2 y JP3.
*/
const byte TRIG = A2;
const byte ECO = A3;
const byte LEDS[] = {4, 5, 6, 13, A0};

float medirCm() {
  digitalWrite(TRIG, LOW);
  delayMicroseconds(4);
  digitalWrite(TRIG, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  unsigned long duracion = pulseIn(ECO, HIGH, 25000UL);   // 25 ms son unos 4 m
  if (duracion == 0) return -1;                           // no hubo eco
  return duracion * 0.0343 / 2;                           // ida y vuelta del sonido
}

void setup() {
  Serial.begin(9600);
  pinMode(TRIG, OUTPUT);
  pinMode(ECO, INPUT);
  for (byte i = 0; i < 5; i++) pinMode(LEDS[i], OUTPUT);
}

void loop() {
  float cm = medirCm();
  byte nivel = 0;

  if (cm < 0) {
    Serial.println(F("Fuera de alcance"));
  } else {
    Serial.print(F("cm:"));
    Serial.println(cm, 1);
    if (cm < 50) nivel = 5 - (byte)(cm / 10);             // mas cerca, mas LED
  }
  for (byte i = 0; i < 5; i++) digitalWrite(LEDS[i], i < nivel);
  delay(100);
}
