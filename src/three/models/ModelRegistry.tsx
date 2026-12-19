import { ComponentId } from '../../data/types';
import { CarbonFilmResistor, ModelProps } from './CarbonFilmResistor';
import { ElectrolyticCapacitor } from './ElectrolyticCapacitor';
import { Led5mm } from './Led5mm';
import { Diode1N4007 } from './Diode1N4007';
import { TransistorBC547 } from './TransistorBC547';
import { Esp32DevKit } from './Esp32DevKit';
import { ArduinoUnoR3 } from './ArduinoUnoR3';
import { HalfSizeBreadboard } from './HalfSizeBreadboard';

const MODEL_MAP: Record<ComponentId, React.ComponentType<ModelProps>> = {
  'carbon-film-resistor': CarbonFilmResistor,
  'electrolytic-capacitor': ElectrolyticCapacitor,
  'led-5mm': Led5mm,
  'diode-1n4007': Diode1N4007,
  'transistor-bc547': TransistorBC547,
  'esp32-devkit': Esp32DevKit,
  'arduino-uno-r3': ArduinoUnoR3,
  'half-size-breadboard': HalfSizeBreadboard,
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
