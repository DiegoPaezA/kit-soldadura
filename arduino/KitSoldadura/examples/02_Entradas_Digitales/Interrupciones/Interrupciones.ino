/*
  Interrupciones: SW1 suma y SW3 resta, aunque el loop este ocupado.
  En el Nano solo D2 y D3 tienen interrupcion externa.
*/
const byte SW1 = 2;
const byte SW3 = 3;
const byte LED1 = 4;

volatile int cuenta = 0;               // volatile: cambia dentro de una interrupcion
volatile unsigned long ultimaSuma = 0;
volatile unsigned long ultimaResta = 0;

void sumar() {
  if (millis() - ultimaSuma > 200) {   // antirrebote
    cuenta++;
    ultimaSuma = millis();
  }
}

void restar() {
  if (millis() - ultimaResta > 200) {
    cuenta--;
    ultimaResta = millis();
  }
}

void setup() {
  Serial.begin(9600);
  pinMode(SW1, INPUT);
  pinMode(SW3, INPUT);
  pinMode(LED1, OUTPUT);
  attachInterrupt(digitalPinToInterrupt(SW1), sumar, FALLING);
  attachInterrupt(digitalPinToInterrupt(SW3), restar, FALLING);
}

void loop() {
  digitalWrite(LED1, !digitalRead(LED1));
  delay(1000);                         // tarea lenta a proposito

  noInterrupts();                      // copia segura de una variable de 2 bytes
  int copia = cuenta;
  interrupts();
  Serial.print(F("Cuenta: "));
  Serial.println(copia);
}
