/*
  Proyecto: juego de reflejos para dos personas.
  SW1 contra SW3. Cuando enciende LED3, gana quien presione primero.
  Presionar antes de tiempo da el punto al rival. Gana quien llegue a 5.
*/
const byte SW1 = 2, SW3 = 3;
const byte LED1 = 4, LED3 = 6, LED5 = A0;     // jugador 1, senal, jugador 2
const byte META = 5;
byte puntos[2] = {0, 0};

bool pulsa(byte pin) { return digitalRead(pin) == LOW; }

void celebrar(byte pin, byte veces) {
  for (byte i = 0; i < veces; i++) {
    digitalWrite(pin, HIGH);
    delay(120);
    digitalWrite(pin, LOW);
    delay(120);
  }
}

void punto(byte jugador, const __FlashStringHelper *motivo) {
  puntos[jugador]++;
  Serial.print(motivo);
  Serial.print(F("  J1 "));
  Serial.print(puntos[0]);
  Serial.print(F(" - "));
  Serial.print(puntos[1]);
  Serial.println(F(" J2"));

  bool final = puntos[jugador] >= META;
  celebrar(jugador == 0 ? LED1 : LED5, final ? 15 : 3);
  if (final) {
    Serial.print(F("*** Gana el jugador "));
    Serial.println(jugador + 1);
    puntos[0] = puntos[1] = 0;
  }
}

void setup() {
  Serial.begin(9600);
  pinMode(SW1, INPUT);
  pinMode(SW3, INPUT);
  pinMode(LED1, OUTPUT);
  pinMode(LED3, OUTPUT);
  pinMode(LED5, OUTPUT);
  Serial.println(F("Espera la luz del centro y presiona tu boton"));
}

void loop() {
  while (pulsa(SW1) || pulsa(SW3)) {}          // ambos deben soltar
  delay(50);
  randomSeed(micros());                        // depende de cuando soltaron

  unsigned long inicio = millis();
  unsigned long espera = random(1500, 5000);
  while (millis() - inicio < espera) {
    if (pulsa(SW1)) { punto(1, F("J1 se adelanto.")); return; }
    if (pulsa(SW3)) { punto(0, F("J2 se adelanto.")); return; }
  }

  digitalWrite(LED3, HIGH);
  inicio = millis();
  bool j1 = false, j2 = false;
  while (!j1 && !j2) {
    j1 = pulsa(SW1);
    j2 = pulsa(SW3);
  }
  unsigned long reaccion = millis() - inicio;
  digitalWrite(LED3, LOW);
  Serial.print(reaccion);
  Serial.println(F(" ms"));

  if (j1 && j2) Serial.println(F("Empate"));
  else punto(j1 ? 0 : 1, F("Punto."));
}
