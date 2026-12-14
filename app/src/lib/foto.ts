import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';

export type ResultadoFoto =
  | { tipo: 'ok'; uri: string; largura: number; altura: number }
  | { tipo: 'cancelado' }
  | { tipo: 'sem-permissao' };

const opcoes: ImagePicker.ImagePickerOptions = {
  mediaTypes: ['images'],
  quality: 0.9,
  exif: false, // não precisamos dos metadados no resultado (isso não limpa o arquivo)
};

/**
 * Reduz para no máximo 1280 px e salva como JPEG comprimido (RNF04: ~500 KB).
 * RNF09: a imagem é recriada a partir dos pixels (UIImage.jpegData no iOS,
 * Bitmap.compress no Android, canvas na web), então o arquivo final sai sem EXIF,
 * inclusive sem o GPS do aparelho. Só este arquivo comprimido pode ser enviado.
 */
async function comprimir(uri: string, largura: number, altura: number) {
  const contexto = ImageManipulator.manipulate(uri);
  if (Math.max(largura, altura) > 1280) {
    contexto.resize(largura >= altura ? { width: 1280, height: null } : { width: null, height: 1280 });
  }
  const imagem = await contexto.renderAsync();
  const salva = await imagem.saveAsync({ format: SaveFormat.JPEG, compress: 0.7 });
  return { uri: salva.uri, largura: salva.width, altura: salva.height };
}

async function processar(resultado: ImagePicker.ImagePickerResult): Promise<ResultadoFoto> {
  if (resultado.canceled || !resultado.assets?.length) return { tipo: 'cancelado' };
  const a = resultado.assets[0];
  return { tipo: 'ok', ...(await comprimir(a.uri, a.width, a.height)) };
}

/** Abre a câmera traseira para fotografar o animal. */
export async function tirarFoto(): Promise<ResultadoFoto> {
  const permissao = await ImagePicker.requestCameraPermissionsAsync();
  if (!permissao.granted) return { tipo: 'sem-permissao' };
  return processar(await ImagePicker.launchCameraAsync({ ...opcoes, cameraType: ImagePicker.CameraType.back }));
}

/** Alternativa: escolher uma foto já tirada. */
export async function escolherDaGaleria(): Promise<ResultadoFoto> {
  return processar(await ImagePicker.launchImageLibraryAsync(opcoes));
}
