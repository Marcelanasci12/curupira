import * as Location from 'expo-location';
import { Platform } from 'react-native';

export type Local = {
  latitude: number;
  longitude: number;
  /** Ex.: "Av. Álvaro Otacílio, Ponta Verde". Pode faltar (ex.: na web ou sem internet). */
  endereco: string | null;
};

export type ResultadoLocal = { tipo: 'ok'; local: Local } | { tipo: 'sem-permissao' } | { tipo: 'erro' };

function montarEndereco(e: Location.LocationGeocodedAddress): string | null {
  const rua = [e.street, e.streetNumber].filter(Boolean).join(', ');
  const partes = [rua || e.name, e.district || e.subregion].filter(Boolean);
  return partes.length ? partes.join(' · ') : null;
}

/** Pega a posição atual (precisão de ~10 m) e tenta descobrir o endereço. */
export async function obterLocalAtual({ comEndereco = true } = {}): Promise<ResultadoLocal> {
  const permissao = await Location.requestForegroundPermissionsAsync();
  if (!permissao.granted) return { tipo: 'sem-permissao' };
  try {
    const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
    const { latitude, longitude } = pos.coords;
    let endereco: string | null = null;
    // O endereço a partir das coordenadas só existe no Android e no iOS.
    if (comEndereco && Platform.OS !== 'web') {
      try {
        const [primeiro] = await Location.reverseGeocodeAsync({ latitude, longitude });
        if (primeiro) endereco = montarEndereco(primeiro);
      } catch {
        endereco = null;
      }
    }
    return { tipo: 'ok', local: { latitude, longitude, endereco } };
  } catch {
    return { tipo: 'erro' };
  }
}

/** Texto curto para mostrar quando não há endereço. */
export function descreverLocal(local: Local) {
  return local.endereco ?? `Localização marcada (${local.latitude.toFixed(5)}, ${local.longitude.toFixed(5)})`;
}
