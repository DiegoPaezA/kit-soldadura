/*
  Motor DC en J2: R11 ajusta la velocidad y SW4 lo enciende o apaga.
  Q1 trabaja como interruptor en D11 (PWM). Un solo sentido de giro.
*/
const byte MOTOR = 11;
const byte POT = A6;
const byte SW4 = 7;
const byte LED1 = 4;
const byte MINIMO = 70;          // por debajo, muchos motores no arrancan

bool encendido = false;
bool anterior = HIGH;

void arranque() {
  analogWrite(MOTOR, 255);       // impulso para vencer la friccion
  delay(80);
}

void setup() {
  pinMode(MOTOR, OUTPUT);
  pinMode(SW4, INPUT);
  pinMode(LED1, OUTPUT);
}

void loop() {
  bool boton = digitalRead(SW4);
  if (boton == LOW && anterior == HIGH) {
    encendido = !encendido;
    if (encendido) arranque();
    delay(30);                   // antirrebote
  }
  anterior = boton;

  int velocidad = map(analogRead(POT), 0, 1023, MINIMO, 255);
  analogWrite(MOTOR, encendido ? velocidad : 0);
  digitalWrite(LED1, encendido);
  delay(10);
}
