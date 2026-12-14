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
  return { db, uid: user.uid, email: user.email };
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

  // Revisão: validação do caso novo e de casos_autores
  const casoBase = {
    foto: null, fotoPendente: true, localizacao: new f.GeoPoint(-9.65, -35.7), geohash: '7nh', endereco: null,
    especie: 'Cachorro', situacao: ['Machucado'], urgencia: 'media', descricao: null, anonimo: false,
    status: 'avistado',
  };
  const novoCaso = (c, extra = {}, { semAutor = false, id } = {}) => {
    const r = id ? f.doc(c.db, 'casos', id) : f.doc(f.collection(c.db, 'casos'));
    const l = f.writeBatch(c.db);
    l.set(r, { ...casoBase, criadoEm: ts(), atualizadoEm: ts(), ...extra });
    if (!semAutor) l.set(f.doc(c.db, 'casos_autores', r.id), { autorId: c.uid, criadoEm: ts() });
    return l.commit();
  };
  await espera('caso com foto externa', novoCaso(b, { foto: 'https://exemplo.com/x.jpg' }), false);
  await espera('caso com campo extra', novoCaso(b, { autorNome: 'Bia' }), false);
  await espera('caso sem situação', novoCaso(b, { situacao: [] }), false);
  await espera('caso com situação inventada', novoCaso(b, { situacao: ['Voando'] }), false);
  await espera('caso com descrição de 301 caracteres', novoCaso(b, { descricao: 'x'.repeat(301) }), false);
  await espera('caso já "a caminho"', novoCaso(b, { status: 'a_caminho' }), false);
  await espera('caso sem registro de autoria', novoCaso(b, {}, { semAutor: true }), false);
  await espera('caso válido da Bia', novoCaso(b), true);
  await espera('reenvio da fila com o mesmo id (já chegou)', novoCaso(a, {}, { id: ref.id }), false);
  await espera('registro de autoria solto', f.setDoc(f.doc(b.db, 'casos_autores', 'naoexiste123'), { autorId: b.uid, criadoEm: ts() }), false);
  await espera('reivindicar autoria do caso da Ana', f.setDoc(f.doc(b.db, 'casos_autores', ref.id), { autorId: b.uid, criadoEm: ts() }), false);

  // Revisão: perfil
  const perfil = (c, extra = {}) =>
    f.setDoc(f.doc(c.db, 'usuarios', c.uid), { nome: 'Bia Souza', email: c.email, raioNotificacaoKm: 3, criadoEm: ts(), ...extra });
  await espera('perfil válido', perfil(b), true);
  await espera('perfil com e-mail de outra pessoa', perfil(b, { email: 'outra@t.com' }), false);
  await espera('perfil com raio de 999 km', perfil(b, { raioNotificacaoKm: 999 }), false);
  await espera('perfil de outra pessoa', f.setDoc(f.doc(b.db, 'usuarios', a.uid), { nome: 'X', criadoEm: ts() }), false);

  // Revisão: comentário e denúncia em caso que não existe
  {
    const r = f.doc(f.collection(a.db, 'casos', 'naoexiste123', 'comentarios'));
    const l = f.writeBatch(a.db);
    l.set(r, { autorId: a.uid, autorNome: 'Ana', texto: 'oi', criadoEm: ts() });
    l.set(f.doc(a.db, 'comentarios_autores', `naoexiste123_${r.id}`), { casoId: 'naoexiste123', comentarioId: r.id, autorId: a.uid, criadoEm: ts() });
    await espera('comentário em caso inexistente', l.commit(), false);
  }
  await espera('denúncia de caso inexistente', f.setDoc(f.doc(a.db, 'denuncias_conteudo', `caso_naoexiste123_${a.uid}`), {
    tipo: 'caso', casoId: 'naoexiste123', comentarioId: null, motivo: 'Spam', detalhes: null, denuncianteId: a.uid, criadoEm: ts(),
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

  // "Ainda está aqui?" (RF08 / RN06)
  const casoRef = f.doc(b.db, 'casos', ref.id);
  await espera('Bia confirma que ainda está aqui', f.updateDoc(casoRef, { confirmadoEm: ts(), atualizadoEm: ts() }), true);
  await espera('Bia diz que não encontrou', f.updateDoc(casoRef, { naoEncontradoEm: ts() }), true);
  await espera('confirmação com data inventada', f.updateDoc(casoRef, { confirmadoEm: new Date(2030, 0, 1), atualizadoEm: ts() }), false);
  await espera('confirmação mudando a urgência junto', f.updateDoc(casoRef, { confirmadoEm: ts(), atualizadoEm: ts(), urgencia: 'baixa' }), false);
  await espera('não encontrei mudando o status', f.updateDoc(casoRef, { naoEncontradoEm: ts(), status: 'encerrado' }), false);

  // Denúncia anônima de maus-tratos (RF27, RF28)
  const anon = await (async () => {
    const appX = initializeApp({ projectId: 'demo-curupira', apiKey: 'x' }, 'anonima');
    const authX = getAuth(appX);
    connectAuthEmulator(authX, 'http://127.0.0.1:9099', { disableWarnings: true });
    const dbX = f.getFirestore(appX);
    f.connectFirestoreEmulator(dbX, '127.0.0.1', 8080);
    await require('firebase/auth').signInAnonymously(authX);
    return { db: dbX };
  })();
  const denunciaBase = {
    tipos: ['Abandono'], quando: 'Hoje', endereco: 'Praça da Jatiúca', localizacao: null,
    descricao: 'Cachorro preso sem água há dias.', status: 'recebida',
  };
  const denunciar = (c, protocolo, extra = {}, { semProtocolo = false, semDenuncia = false } = {}) => {
    const lote = f.writeBatch(c.db);
    if (!semDenuncia) lote.set(f.doc(c.db, 'denuncias_maus_tratos', protocolo), { ...denunciaBase, criadoEm: ts(), ...extra });
    if (!semProtocolo) lote.set(f.doc(c.db, 'protocolos', protocolo), { status: 'recebida', criadoEm: ts(), atualizadoEm: ts() });
    return lote.commit();
  };
  const LETRAS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const quatro = () => Array.from({ length: 4 }, () => LETRAS[Math.floor(Math.random() * 32)]).join('');
  const sorteio = () => `CUR-${quatro()}-${quatro()}`;
  const p1 = sorteio();
  await espera('denúncia anônima (sem conta) com protocolo', denunciar(anon, p1), true);
  await espera('denúncia de quem tem conta, sem guardar quem é', denunciar(a, sorteio()), true);
  await espera('denúncia com GPS', denunciar(anon, sorteio(), { localizacao: new f.GeoPoint(-9.65, -35.7) }), true);
  await espera('denúncia guardando quem denunciou', denunciar(a, sorteio(), { autorId: a.uid }), false);
  await espera('denúncia sem o status público', denunciar(anon, sorteio(), {}, { semProtocolo: true }), false);
  await espera('status público sem denúncia', denunciar(anon, sorteio(), {}, { semDenuncia: true }), false);
  await espera('protocolo fora do formato', denunciar(anon, 'CUR-IIII-0000'), false);
  await espera('protocolo repetido (sobrescrever)', denunciar(anon, p1), false);
  await espera('denúncia com tipo inválido', denunciar(anon, sorteio(), { tipos: ['Qualquer'] }), false);
  await espera('denúncia com descrição curta', denunciar(anon, sorteio(), { descricao: 'oi' }), false);
  await espera('denúncia já como concluída', denunciar(anon, sorteio(), { status: 'concluida' }), false);
  await espera('consultar status pelo protocolo', f.getDoc(f.doc(b.db, 'protocolos', p1)), true);
  await espera('listar protocolos', f.getDocs(f.collection(b.db, 'protocolos')), false);
  await espera('ler a denúncia completa', f.getDoc(f.doc(b.db, 'denuncias_maus_tratos', p1)), false);
  await espera('mudar o status da própria denúncia', f.updateDoc(f.doc(anon.db, 'protocolos', p1), { status: 'concluida' }), false);

  console.log(falhas ?`\n${falhas} FALHA(S)` : '\nTODOS OS TESTES PASSARAM');
  process.exit(falhas ? 1 : 0);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
