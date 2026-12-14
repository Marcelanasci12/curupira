import { StyleSheet, View } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import Svg, { Path } from 'react-native-svg';

import { COR_URGENCIA } from '@/components/chip-urgencia';
import { HOMENAGEM } from '@/constants/homenagem';
import { Cores } from '@/constants/theme';
import { tituloDoCaso, type Caso, type Centro } from '@/lib/casos-proximos';

type Props = {
  casos: Caso[];
  centro: Centro;
  selecionadoId?: string;
  aoSelecionar: (caso: Caso) => void;
  homenagemAtiva?: boolean;
  aoSelecionarHomenagem?: () => void;
};

/** Mapa com um marcador por caso, colorido pela urgência. Apple Maps no iOS, Google Maps no Android. */
export function MapaCasos({ casos, centro, selecionadoId, aoSelecionar, homenagemAtiva, aoSelecionarHomenagem }: Props) {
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

      {/* Estrela em memória da Camila Regina (issue #48), num ponto aproximado da Jatiúca */}
      <Marker
        coordinate={HOMENAGEM.local}
        onPress={aoSelecionarHomenagem}
        accessibilityLabel={`Em memória de ${HOMENAGEM.nome}`}
        zIndex={homenagemAtiva ? 2 : 0}>
        <View style={[styles.halo, homenagemAtiva && styles.haloAtivo]}>
          <View style={styles.estrela}>
            <Svg width={16} height={16} viewBox="0 0 24 24">
              <Path
                d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z"
                fill={Cores.fundoDecorativo}
              />
            </Svg>
          </View>
        </View>
      </Marker>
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
  halo: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(232, 97, 28, 0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  haloAtivo: { width: 58, height: 58, borderRadius: 29 },
  estrela: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Cores.fundoPrimarioForte,
    borderWidth: 2,
    borderColor: Cores.fundoDecorativo,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
