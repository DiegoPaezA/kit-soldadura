/*
  Temperatura con TMP36 en J8 (A2).
  Entrega 0,5 V a 0 grados y sube 10 mV por grado.
*/
const byte SENSOR = A2;
const byte LED1 = 4;
const float ALARMA = 30.0;       // grados Celsius

float leerTemperatura() {
  long suma = 0;
  for (byte i = 0; i < 20; i++) {      // promedio para reducir ruido
    suma += analogRead(SENSOR);
    delay(5);
  }
  float voltios = (suma / 20.0) * 5.0 / 1023.0;
  return (voltios - 0.5) * 100.0;      // para un LM35 usa: voltios * 100.0
}

void setup() {
  Serial.begin(9600);
  pinMode(LED1, OUTPUT);
}

void loop() {
  float temperatura = leerTemperatura();
  digitalWrite(LED1, temperatura > ALARMA);
  Serial.print(F("temperatura:"));
  Serial.println(temperatura, 1);
  delay(900);
}
