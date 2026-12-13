import { StyleSheet, View } from 'react-native';
import MapView, { Marker } from 'react-native-maps';

import { COR_URGENCIA } from '@/components/chip-urgencia';
import { Cores } from '@/constants/theme';
import { tituloDoCaso, type Caso, type Centro } from '@/lib/casos-proximos';

type Props = {
  casos: Caso[];
  centro: Centro;
  selecionadoId?: string;
  aoSelecionar: (caso: Caso) => void;
};

/** Mapa com um marcador por caso, colorido pela urgência. Apple Maps no iOS, Google Maps no Android. */
export function MapaCasos({ casos, centro, selecionadoId, aoSelecionar }: Props) {
  return (
    <MapView
      style={StyleSheet.absoluteFill}
      initialRegion={{ ...centro, latitudeDelta: 0.04, longitudeDelta: 0.04 }}
      showsUserLocation
      showsMyLocationButton={false}
      toolbarEnabled={false}
      showsPointsOfInterests={false}>
      {casos.map((c) => {
        const ativo = c.id === selecionadoId;
        return (
          <Marker
            key={c.id}
            coordinate={{ latitude: c.latitude, longitude: c.longitude }}
            onPress={() => aoSelecionar(c)}
            accessibilityLabel={tituloDoCaso(c)}>
            <View style={[styles.pino, { backgroundColor: COR_URGENCIA[c.urgencia] }, ativo && styles.pinoAtivo]}>
              <View style={styles.centro} />
            </View>
          </Marker>
        );
      })}
    </MapView>
  );
}

const styles = StyleSheet.create({
  pino: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 3,
    borderColor: Cores.fundoSuperficie,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pinoAtivo: { width: 40, height: 40, borderRadius: 20 },
  centro: { width: 9, height: 9, borderRadius: 5, backgroundColor: Cores.fundoSuperficie },
});
