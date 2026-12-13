// Testes das regras do Firestore no emulador, com duas contas (Ana e Bia).
// Usa o SDK do Firebase instalado em app/node_modules. Precisa de Java.
//
// Como rodar (dentro da pasta firebase/):
//   NODE_PATH=../app/node_modules firebase emulators:exec --only auth,firestore --project demo-curupira "node testes/regras.cjs"
//
// Não cobre a expiração de 3 h do "Estou indo" (o emulador não deixa adiantar o relógio).
const { initializeApp } = require('firebase/app');
const { getAuth, connectAuthEmulator, createUserWithEmailAndPassword } = require('firebase/auth');
const f = require('firebase/firestore');

let falhas = 0;
async function espera(nome, promessa, deveFuncionar) {
  try {
    await promessa;
    console.log(deveFuncionar ? 'OK   ' : 'FALHA', nome, deveFuncionar ? '' : '(deveria ser bloqueado)');
    if (!deveFuncionar) falhas++;
  } catch (e) {
    console.log(!deveFuncionar ? 'OK   ' : 'FALHA', nome, deveFuncionar ? `(${e.code})` : '');
    if (deveFuncionar) falhas++;
  }
}

async function cliente(nome) {
  const app = initializeApp({ projectId: 'demo-curupira', apiKey: 'x' }, nome);
  const auth = getAuth(app);
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
  const db = f.getFirestore(app);
  f.connectFirestoreEmulator(db, '127.0.0.1', 8080);
  const { user } = await createUserWithEmailAndPassword(auth, `${nome}${Date.now()}@t.com`, 'senha123');
  return { db, uid: user.uid };
}

(async () => {
  const a = await cliente('ana');
  const b = await cliente('bia');
  const ts = f.serverTimestamp;

  // Caso criado pela Ana
  const ref = f.doc(f.collection(a.db, 'casos'));
  const lote = f.writeBatch(a.db);
  lote.set(ref, {
    foto: null, fotoPendente: true, localizacao: new f.GeoPoint(-9.65, -35.7), geohash: '7nh', endereco: null,
    especie: 'Gato', situacao: ['Filhote'], urgencia: 'alta', descricao: null, anonimo: true,
    status: 'avistado', criadoEm: ts(), atualizadoEm: ts(),
  });
  lote.set(f.doc(a.db, 'casos_autores', ref.id), { autorId: a.uid, criadoEm: ts() });
  await espera('criar caso com espécie válida', lote.commit(), true);
  await espera('criar caso com espécie inválida', f.setDoc(f.doc(f.collection(a.db, 'casos')), {
    foto: null, localizacao: new f.GeoPoint(0, 0), geohash: 'x', situacao: [], urgencia: 'alta', status: 'avistado', especie: 'Dragão',
  }), false);

  const refB = f.doc(b.db, 'casos', ref.id);
  const refA = f.doc(a.db, 'casos', ref.id);
  const indo = (uid) => ({ status: 'a_caminho', indoUid: uid, indoEm: ts(), atualizadoEm: ts() });

  await espera('Bia marca Estou indo', f.updateDoc(refB, indo(b.uid)), true);
  await espera('Ana tenta marcar com Bia indo', f.updateDoc(refA, indo(a.uid)), false);
  await espera('Bia renova o prazo', f.updateDoc(refB, indo(b.uid)), true);
  await espera('Ana tenta marcar em nome da Bia', f.updateDoc(refA, indo(b.uid)), false);
  await espera('Ana tenta desistir pela Bia', f.updateDoc(refA, { status: 'avistado', indoUid: null, indoEm: null, atualizadoEm: ts() }), false);
  await espera('Bia tenta mudar urgência junto', f.updateDoc(refB, { ...indo(b.uid), urgencia: 'baixa' }), false);
  await espera('Bia tenta marcar como resgatado', f.updateDoc(refB, { status: 'resgatado', atualizadoEm: ts() }), false);
  await espera('Bia desiste', f.updateDoc(refB, { status: 'avistado', indoUid: null, indoEm: null, atualizadoEm: ts() }), true);
  await espera('Ana marca depois que Bia desistiu', f.updateDoc(refA, indo(a.uid)), true);

  // Comentários
  const comentar = (c, mostrar, extra = {}, semAutoria = false) => {
    const r = f.doc(f.collection(c.db, 'casos', ref.id, 'comentarios'));
    const l = f.writeBatch(c.db);
    l.set(r, { autorId: mostrar ? c.uid : null, autorNome: mostrar ? 'Ana' : null, texto: 'Ainda está aqui', criadoEm: ts(), ...extra });
    if (!semAutoria) l.set(f.doc(c.db, 'comentarios_autores', `${ref.id}_${r.id}`), { casoId: ref.id, comentarioId: r.id, autorId: c.uid, criadoEm: ts() });
    return l.commit().then(() => r.id);
  };
  let idA;
  await espera('comentário com nome', comentar(a, true).then((id) => (idA = id)), true);
  await espera('comentário sem nome', comentar(a, false), true);
  await espera('comentário sem registro de autoria', comentar(a, true, {}, true), false);
  await espera('comentário vazio', comentar(a, true, { texto: '' }), false);
  await espera('comentário com 501 caracteres', comentar(a, true, { texto: 'x'.repeat(501) }), false);
  await espera('comentário com campo extra', comentar(a, true, { foto: 'x' }), false);
  await espera('comentário sem nome mas com nome preenchido', comentar(a, false, { autorNome: 'Ana' }), false);
  await espera('Bia apaga comentário da Ana', f.deleteDoc(f.doc(b.db, 'casos', ref.id, 'comentarios', idA)), false);
  await espera('Bia lê autoria dos comentários', f.getDocs(f.collection(b.db, 'comentarios_autores')), false);
  await espera('Ana apaga o próprio comentário', f.deleteDoc(f.doc(a.db, 'casos', ref.id, 'comentarios', idA)), true);

  // Denúncias de conteúdo (RF11)
  const den = (c, id, extra = {}) =>
    f.setDoc(f.doc(c.db, 'denuncias_conteudo', id), {
      tipo: 'caso', casoId: ref.id, comentarioId: null, motivo: 'Spam', detalhes: null,
      denuncianteId: c.uid, criadoEm: ts(), ...extra,
    });
  await espera('Bia denuncia o caso', den(b, `caso_${ref.id}_${b.uid}`), true);
  await espera('Bia denuncia o mesmo caso de novo', den(b, `caso_${ref.id}_${b.uid}`, { motivo: 'Outro' }), false);
  await espera('Bia denuncia em nome da Ana', den(b, `caso_${ref.id}_${a.uid}`, { denuncianteId: a.uid }), false);
  await espera('denúncia com id que não bate', den(b, `qualquer_${b.uid}`), false);
  await espera('denúncia com motivo inválido', den(a, `caso_${ref.id}_${a.uid}`, { motivo: 'Não gostei' }), false);
  await espera('denúncia com detalhes longos', den(a, `caso_${ref.id}_${a.uid}`, { detalhes: 'x'.repeat(301) }), false);
  await espera('Ana denuncia comentário', den(a, `comentario_${ref.id}_c1_${a.uid}`, { tipo: 'comentario', comentarioId: 'c1', detalhes: 'xingou' }), true);
  await espera('denúncia de comentário sem comentarioId', den(b, `comentario_${ref.id}_c1_${b.uid}`, { tipo: 'comentario' }), false);
  await espera('Ana lê denúncias', f.getDocs(f.collection(a.db, 'denuncias_conteudo')), false);

  console.log(falhas ?`\n${falhas} FALHA(S)` : '\nTODOS OS TESTES PASSARAM');
  process.exit(falhas ? 1 : 0);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
