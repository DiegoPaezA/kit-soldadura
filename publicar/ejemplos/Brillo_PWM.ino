/*
  Brillo con PWM: LED2 y LED3 respiran en sentido contrario.
  Entre los LED de la placa, solo D5 y D6 tienen PWM.
*/
const byte LED2 = 5;
const byte LED3 = 6;

void setup() {
  pinMode(LED2, OUTPUT);
  pinMode(LED3, OUTPUT);
}

void loop() {
  for (int brillo = 0; brillo <= 255; brillo++) {
    analogWrite(LED2, brillo);
    analogWrite(LED3, 255 - brillo);
    delay(6);
  }
  for (int brillo = 255; brillo >= 0; brillo--) {
    analogWrite(LED2, brillo);
    analogWrite(LED3, 255 - brillo);
    delay(6);
  }
}
