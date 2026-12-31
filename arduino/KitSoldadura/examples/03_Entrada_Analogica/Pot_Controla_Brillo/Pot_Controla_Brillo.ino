/*
  El potenciometro controla el brillo de LED2.
  La entrada tiene 1024 niveles y la salida PWM solo 256.
*/
const byte POT = A6;
const byte LED2 = 5;

void setup() {
  pinMode(LED2, OUTPUT);
}

void loop() {
  int lectura = analogRead(POT);
  int brillo = map(lectura, 0, 1023, 0, 255);
  analogWrite(LED2, brillo);
  delay(10);
}
