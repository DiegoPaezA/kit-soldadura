/*
  Proyecto: riego automatico.
  Sensor de humedad en J12, rele en J4 para una bomba de bajo voltaje,
  LCD en J3. R11 ajusta la humedad minima.
  La bomba tiene un tiempo maximo de trabajo y un descanso obligatorio.
*/
#include <LiquidCrystal_I2C.h>

const byte SENSOR = A7, POT = A6, RELE = A1, LED1 = 4;
const byte ACTIVO = LOW;                       // nivel que activa tu rele
const int SECO = 800, MOJADO = 350;            // calibra con Humedad_Suelo
const unsigned long MAX_RIEGO = 5000;
const unsigned long DESCANSO = 15000;

LiquidCrystal_I2C lcd(0x27, 16, 2);
bool regando = false;
unsigned long cambio = 0;

void bomba(bool encender) {
  regando = encender;
  cambio = millis();
  digitalWrite(RELE, encender ? ACTIVO : !ACTIVO);
  digitalWrite(LED1, encender);
}

void setup() {
  digitalWrite(RELE, !ACTIVO);                 // reposo antes de activar el pin
  pinMode(RELE, OUTPUT);
  pinMode(LED1, OUTPUT);
  lcd.init();
  lcd.backlight();
  cambio = millis();
}

void loop() {
  int humedad = constrain(map(analogRead(SENSOR), SECO, MOJADO, 0, 100), 0, 100);
  int minimo = map(analogRead(POT), 0, 1023, 10, 80);
  unsigned long t = millis() - cambio;

  if (!regando && humedad < minimo && t > DESCANSO) bomba(true);
  else if (regando && (humedad > minimo + 5 || t > MAX_RIEGO)) bomba(false);

  char linea[17];
  snprintf(linea, sizeof(linea), "Hum %3d Min %3d ", humedad, minimo);
  lcd.setCursor(0, 0);
  lcd.print(linea);
  lcd.setCursor(0, 1);
  lcd.print(regando ? F("Regando...      ") : F("En espera       "));
  delay(200);
}
