/*
  Comandos por USB: escribe en el monitor serie y controla los LED.
    1 a 5   cambia el LED correspondiente
    e       muestra el estado de las entradas
    0       apaga todo
*/
const byte LEDS[] = {4, 5, 6, 13, A0};

void mostrarEstado() {
  Serial.print(F("SW1="));   Serial.print(digitalRead(2) == LOW);
  Serial.print(F(" SW3="));  Serial.print(digitalRead(3) == LOW);
  Serial.print(F(" SW4="));  Serial.print(digitalRead(7) == LOW);
  Serial.print(F(" DIP1=")); Serial.print(digitalRead(8) == LOW);
  Serial.print(F(" DIP2=")); Serial.print(digitalRead(12) == LOW);
  Serial.print(F(" POT="));  Serial.println(analogRead(A6));
}

void setup() {
  Serial.begin(9600);
  for (byte i = 0; i < 5; i++) pinMode(LEDS[i], OUTPUT);
  Serial.println(F("Comandos: 1 a 5 = LED, e = estado, 0 = apagar"));
}

void loop() {
  if (!Serial.available()) return;
  char c = Serial.read();

  if (c >= '1' && c <= '5') {
    byte led = LEDS[c - '1'];
    digitalWrite(led, !digitalRead(led));
    Serial.print(F("LED"));
    Serial.print(c);
    Serial.println(digitalRead(led) ? F(" encendido") : F(" apagado"));
  } else if (c == '0') {
    for (byte i = 0; i < 5; i++) digitalWrite(LEDS[i], LOW);
    Serial.println(F("Todo apagado"));
  } else if (c == 'e') {
    mostrarEstado();
  }
}
