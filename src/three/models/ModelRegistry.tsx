import { ComponentId } from '../../data/types';
import { CarbonFilmResistor, ModelProps } from './CarbonFilmResistor';
import { ElectrolyticCapacitor } from './ElectrolyticCapacitor';
import { Led5mm } from './Led5mm';
import { Diode1N4007 } from './Diode1N4007';
import { TransistorBC547 } from './TransistorBC547';
import { Esp32DevKit } from './Esp32DevKit';
import { ArduinoUnoR3 } from './ArduinoUnoR3';
import { HalfSizeBreadboard } from './HalfSizeBreadboard';
import { AaAlkalineBattery } from './AaAlkalineBattery';
import { Battery9v } from './Battery9v';
import { Cr2032CoinCell } from './Cr2032CoinCell';
import { Regulator7805 } from './Regulator7805';
import { LdrPhotoresistor } from './LdrPhotoresistor';
import { IrPhotodiode } from './IrPhotodiode';
import { Bh1750LightSensor } from './Bh1750LightSensor';
import { HcSr04Ultrasonic } from './HcSr04Ultrasonic';
import { Vl53l0xTofSensor } from './Vl53l0xTofSensor';
import { Sg90MicroServo } from './Sg90MicroServo';
import { Mg996rServo } from './Mg996rServo';
import { DcHobbyMotor130 } from './DcHobbyMotor130';

const MODEL_MAP: Record<ComponentId, React.ComponentType<ModelProps>> = {
  'carbon-film-resistor': CarbonFilmResistor,
  'electrolytic-capacitor': ElectrolyticCapacitor,
  'led-5mm': Led5mm,
  'diode-1n4007': Diode1N4007,
  'transistor-bc547': TransistorBC547,
  'esp32-devkit': Esp32DevKit,
  'arduino-uno-r3': ArduinoUnoR3,
  'half-size-breadboard': HalfSizeBreadboard,
  'aa-alkaline-battery': AaAlkalineBattery,
  'battery-9v': Battery9v,
  'cr2032-coin-cell': Cr2032CoinCell,
  'regulator-7805': Regulator7805,
  'ldr-photoresistor': LdrPhotoresistor,
  'ir-photodiode': IrPhotodiode,
  'bh1750-light-sensor': Bh1750LightSensor,
  'hc-sr04-ultrasonic': HcSr04Ultrasonic,
  'vl53l0x-tof-sensor': Vl53l0xTofSensor,
  'sg90-micro-servo': Sg90MicroServo,
  'mg996r-servo': Mg996rServo,
  'dc-hobby-motor-130': DcHobbyMotor130,
};

export function ComponentModel({
  componentId,
  explode,
}: {
  componentId: ComponentId;
  explode: number;
}) {
  const Model = MODEL_MAP[componentId];
  return <Model explode={explode} />;
}
