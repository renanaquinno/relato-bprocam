const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const form = $('#reportForm');
let page = 1;
let reportType = null;
try {
  ['relatoDraft', 'relatoDraft-occurrence', 'relatoDraft-service', 'relatoDraft-traffic']
    .forEach(key => localStorage.removeItem(key));
} catch {
  // O formulário funciona normalmente mesmo quando o armazenamento local está indisponível.
}
const REPORT_TYPES = {
  occurrence: {
    title: 'RELATÓRIO DE OCORRÊNCIA', noun: 'ocorrência', step1: 'Dados da ocorrência', step2: 'Envolvidos e materiais',
    page1: 'Dados da ocorrência', page1Help: 'Informações básicas para identificar o atendimento.', location: 'Local da ocorrência',
    page2: 'Envolvidos e materiais', nature: ['Natureza', 'Infrações ou fatos relacionados.'], person: ['Presos / apreendidos', 'Informe nome completo; o relatório exibirá apenas as iniciais.'], material: ['Materiais apreendidos', 'Descreva objetos e respectivas quantidades.'], history: 'Histórico da ocorrência',
    placeholders: ['Tráfico de Drogas Art. 33 da Lei Nº 11.343/2006', 'Nome completo', 'Idade', 'Descreva o item apreendido']
  },
  service: {
    title: 'RELATÓRIO DE SERVIÇO', noun: 'serviço', step1: 'Dados do serviço', step2: 'Atividades e recursos',
    page1: 'Dados do serviço', page1Help: 'Informações do turno ou da missão executada.', location: 'Local de atuação',
    page2: 'Atividades e recursos', nature: ['Atividades realizadas', 'Ações, pontos-base, patrulhamentos ou missões.'], person: ['Policiais empregados', 'Informe o nome e a função de cada policial.'], material: ['Recursos empregados', 'Viaturas, motocicletas e demais equipamentos.'], history: 'Resumo do serviço',
    placeholders: ['Patrulhamento ostensivo na área central', 'Nome ou matrícula', 'Função', '02 motocicletas ROCAM']
  },
  traffic: {
    title: 'RELATÓRIO DE TRÂNSITO', noun: 'trânsito', step1: 'Dados do atendimento', step2: 'Natureza da infração',
    page1: 'Dados do atendimento de trânsito', page1Help: 'Informações básicas da fiscalização ou do sinistro.', location: 'Local do fato ou fiscalização',
    page2: 'Natureza da ocorrência', nature: ['Natureza / enquadramento', 'Pesquise pelo artigo ou descrição. A autuação pela PM depende de designação/convênio e da competência sobre a via.'], person: ['Condutores / envolvidos', 'Informe nome completo e idade, quando disponível.'], material: ['Veículos / documentos', 'Informe placa, modelo, cor e documentos recolhidos.'], history: 'Histórico da fiscalização',
    placeholders: ['Art. 230, IV, do CTB', 'Nome completo', 'Idade', 'Honda CG 160, placa ABC1D23, cor preta']
  }
};
const SERVICE_STATS = [
  ['people', 'Pessoas'], ['motorcycles', 'Motos'], ['cars', 'Carro'],
  ['firearms', 'Arma de Fogo'], ['ammunition', 'Munições'], ['drugs', 'Entorpecentes'],
  ['recovered', 'Veículos recuperados'], ['phones', 'Celulares recuperados'],
  ['cop', 'COP'], ['tco', 'TCO', true], ['bo', 'B.O.', true], ['ait', 'A.I.T.', true],
  ['removal', 'Remoção Veículo'], ['conducted', 'Pessoas conduzidas']
];
const TRAFFIC_INFRACTIONS = [
  'Art. 162, I, do CTB — Dirigir sem CNH, PPD ou ACC',
  'Art. 162, II, do CTB — Dirigir com CNH, PPD ou ACC cassada ou suspensa',
  'Art. 162, III, do CTB — Dirigir com categoria diferente da exigida',
  'Art. 162, V, do CTB — Dirigir com habilitação vencida há mais de 30 dias',
  'Art. 162, VI, do CTB — Dirigir sem usar lentes corretoras, aparelho auxiliar ou adaptação exigida',
  'Art. 162, VII, do CTB — Dirigir sem cursos especializados ou sem autorização específica exigidos',
  'Art. 163 c/c art. 162 do CTB — Entregar a direção a condutor em situação irregular',
  'Art. 164 c/c art. 162 do CTB — Permitir que condutor em situação irregular tome posse do veículo',
  'Art. 165 do CTB — Dirigir sob influência de álcool ou substância psicoativa',
  'Art. 165-A do CTB — Recusar teste, exame clínico, perícia ou procedimento para verificar influência de álcool/substância',
  'Art. 165-B do CTB — Dirigir veículo das categorias C, D ou E sem exame toxicológico periódico',
  'Art. 165-C do CTB — Deixar de realizar o exame toxicológico após 30 dias do vencimento do prazo',
  'Art. 165-D do CTB — Não comprovar a realização do exame toxicológico periódico',
  'Art. 166 do CTB — Confiar ou entregar veículo a pessoa sem condições de dirigi-lo com segurança',
  'Art. 167 do CTB — Deixar condutor ou passageiro de usar cinto de segurança',
  'Art. 168 do CTB — Transportar criança sem observar as normas de segurança',
  'Art. 169 do CTB — Dirigir sem atenção ou sem os cuidados indispensáveis',
  'Art. 170 do CTB — Dirigir ameaçando pedestres ou demais veículos',
  'Art. 171 do CTB — Usar veículo para arremessar água ou detritos sobre pedestres/veículos',
  'Art. 172 do CTB — Atirar do veículo ou abandonar na via objetos/substâncias',
  'Art. 173 do CTB — Disputar corrida (racha)',
  'Art. 174 do CTB — Promover ou participar de competição, evento ou exibição sem autorização',
  'Art. 175 do CTB — Utilizar veículo para exibir manobra perigosa',
  'Art. 176, I, do CTB — Envolvido em sinistro com vítima deixar de prestar/providenciar socorro',
  'Art. 176, II, do CTB — Envolvido em sinistro com vítima deixar de adotar medidas para evitar perigo',
  'Art. 176, III, do CTB — Envolvido em sinistro com vítima deixar de preservar o local',
  'Art. 176, IV, do CTB — Envolvido em sinistro com vítima deixar de remover o veículo quando determinado',
  'Art. 176, V, do CTB — Envolvido em sinistro com vítima deixar de identificar-se ou prestar informações',
  'Art. 177 do CTB — Deixar de prestar socorro à vítima quando solicitado pela autoridade/agente',
  'Art. 178 do CTB — Deixar de remover veículo envolvido em sinistro sem vítima quando necessário',
  'Art. 179, I, do CTB — Reparar veículo na via, em pista de rolamento de rodovia/via rápida',
  'Art. 179, II, do CTB — Reparar veículo na via, salvo impedimento e sinalização adequada',
  'Art. 180 do CTB — Ter veículo imobilizado na via por falta de combustível',
  'Art. 181, I, do CTB — Estacionar afastado da guia da calçada (meio-fio) de 50 cm a 1 m',
  'Art. 181, II, do CTB — Estacionar afastado da guia da calçada a mais de 1 m',
  'Art. 181, III, do CTB — Estacionar no acostamento, salvo força maior',
  'Art. 181, IV, do CTB — Estacionar em desacordo com as posições estabelecidas no CTB',
  'Art. 181, V, do CTB — Estacionar na pista de rolamento de estrada/rodovia/via de trânsito rápido',
  'Art. 181, VI, do CTB — Estacionar junto a hidrante, registro de água ou tampa de poço sinalizados',
  'Art. 181, VII, do CTB — Estacionar nos acostamentos de rodovias/estradas, salvo força maior',
  'Art. 181, VIII, do CTB — Estacionar no passeio, faixa de pedestres, ciclovia, ilha, refúgio ou canteiro',
  'Art. 181, IX, do CTB — Estacionar sobre/impedindo acesso a guia rebaixada',
  'Art. 181, X, do CTB — Estacionar impedindo a movimentação de outro veículo',
  'Art. 181, XI, do CTB — Estacionar ao lado de outro veículo em fila dupla',
  'Art. 181, XII, do CTB — Estacionar na área de cruzamento, prejudicando a circulação',
  'Art. 181, XIII, do CTB — Estacionar onde houver sinalização proibitiva',
  'Art. 181, XIV, do CTB — Estacionar em viaduto, ponte ou túnel',
  'Art. 181, XV, do CTB — Estacionar na contramão de direção',
  'Art. 181, XVI, do CTB — Estacionar em aclive/declive sem freio de estacionamento/calço',
  'Art. 181, XVII, do CTB — Estacionar em desacordo com condições/posições da sinalização',
  'Art. 181, XVIII, do CTB — Estacionar em local/horário proibido especificamente pela sinalização',
  'Art. 181, XIX, do CTB — Estacionar em vaga de estacionamento regulamentado sem credencial',
  'Art. 181, XX, do CTB — Estacionar nas vagas reservadas a pessoa com deficiência/idoso sem credencial',
  'Art. 182 do CTB — Parar em desacordo com as hipóteses e sinalização previstas no artigo (indicar inciso)',
  'Art. 183 do CTB — Parar sobre faixa de pedestres na mudança de sinal luminoso',
  'Art. 184, I, do CTB — Transitar na faixa/pista da direita exclusiva para determinado tipo de veículo',
  'Art. 184, II, do CTB — Transitar na faixa/pista da esquerda exclusiva para determinado tipo de veículo',
  'Art. 184, III, do CTB — Transitar em faixa/pista exclusiva de transporte público coletivo',
  'Art. 185, I, do CTB — Deixar de conservar veículo na faixa a ele destinada pela sinalização',
  'Art. 185, II, do CTB — Deixar de conservar veículo lento/maior na faixa da direita',
  'Art. 186, I, do CTB — Transitar pela contramão em via de sentido único',
  'Art. 186, II, do CTB — Transitar pela contramão em via de sentido duplo, salvo ultrapassagem permitida',
  'Art. 187, I, do CTB — Transitar em local/horário não permitido pela regulamentação',
  'Art. 187, II, do CTB — Transitar com veículo de carga em local/horário não permitido',
  'Art. 188 do CTB — Transitar ao lado de outro veículo, interrompendo/perturbando o trânsito',
  'Art. 189 do CTB — Deixar de dar passagem a veículo de emergência devidamente identificado',
  'Art. 190 do CTB — Seguir veículo em serviço de urgência, aproveitando-se para passar à frente',
  'Art. 191 do CTB — Forçar passagem entre veículos que transitam em sentidos opostos',
  'Art. 192 do CTB — Deixar de guardar distância de segurança lateral/frontal',
  'Art. 193 do CTB — Transitar sobre calçada, passeio, ciclovia, canteiro, ilha ou refúgio',
  'Art. 194 do CTB — Transitar em marcha à ré, salvo pequenas manobras e sem risco',
  'Art. 195 do CTB — Desobedecer às ordens da autoridade/agente de trânsito',
  'Art. 196 do CTB — Deixar de indicar com antecedência manobra de mudança de direção/faixa',
  'Art. 197 do CTB — Deixar de deslocar o veículo para a faixa adequada antes de manobra',
  'Art. 198 do CTB — Deixar de dar passagem pela esquerda quando solicitado',
  'Art. 199 do CTB — Ultrapassar pela direita, salvo exceção legal',
  'Art. 200 do CTB — Ultrapassar pela direita veículo de transporte coletivo/escolar parado para embarque/desembarque',
  'Art. 201 do CTB — Deixar de guardar distância lateral de bicicleta ao ultrapassar',
  'Art. 202, I, do CTB — Ultrapassar pelo acostamento',
  'Art. 202, II, do CTB — Ultrapassar em interseção ou passagem de nível',
  'Art. 203 do CTB — Ultrapassar pela contramão em local/situação proibidos (indicar inciso)',
  'Art. 204 do CTB — Deixar de parar no acostamento à direita para cruzar/passar linha férrea',
  'Art. 205 do CTB — Ultrapassar veículo em cortejo/desfile/formação militar sem autorização',
  'Art. 206, I, do CTB — Executar operação de retorno em local proibido',
  'Art. 206, II, do CTB — Executar retorno em curvas, aclives/declives, pontes, viadutos/túneis',
  'Art. 206, III, do CTB — Executar retorno em local com sinalização proibitiva',
  'Art. 206, IV, do CTB — Executar retorno em interseção prejudicando a circulação/segurança',
  'Art. 206, V, do CTB — Executar retorno passando por cima de calçada, passeio, ilha ou canteiro',
  'Art. 207 do CTB — Executar conversão à direita/esquerda em local proibido',
  'Art. 208 do CTB — Avançar sinal vermelho ou parada obrigatória',
  'Art. 209 do CTB — Transpor bloqueio viário ou deixar de entrar em área de pesagem',
  'Art. 209-A do CTB — Evadir-se da cobrança pelo uso de rodovia/via urbana (pedágio/free flow)',
  'Art. 210 do CTB — Transpor, sem autorização, bloqueio viário policial',
  'Art. 211 do CTB — Ultrapassar veículos em fila junto a sinal luminoso, cancela, bloqueio ou obstáculo',
  'Art. 212 do CTB — Deixar de parar antes de transpor linha férrea',
  'Art. 213, I, do CTB — Deixar de parar bloqueando interseção/faixa de pedestres',
  'Art. 213, II, do CTB — Impedir obstrução de marcha de cortejo/desfile/formação militar',
  'Art. 214 do CTB — Deixar de dar preferência a pedestre/veículo não motorizado (indicar inciso)',
  'Art. 215 do CTB — Deixar de dar preferência em interseção/fluxo de circulação (indicar inciso)',
  'Art. 216 do CTB — Entrar/sair de fila de veículos estacionados sem dar preferência a pedestres e outros veículos',
  'Art. 217 do CTB — Entrar/sair de área lindeira sem posicionamento adequado e sem precaução',
  'Art. 218, I, do CTB — Transitar até 20% acima da velocidade máxima',
  'Art. 218, II, do CTB — Transitar mais de 20% até 50% acima da velocidade máxima',
  'Art. 218, III, do CTB — Transitar mais de 50% acima da velocidade máxima',
  'Art. 219 do CTB — Transitar em velocidade inferior à metade da máxima, obstruindo o trânsito',
  'Art. 220 do CTB — Deixar de reduzir velocidade nas situações previstas (indicar inciso)',
  'Art. 221 do CTB — Portar placa em desacordo com especificações/modelos do CONTRAN',
  'Art. 222 do CTB — Deixar de manter funcionando luz de placa/luzes de direção em emergência',
  'Art. 223 do CTB — Transitar com farol desregulado ou luz alta perturbando outros condutores',
  'Art. 224 do CTB — Fazer uso de luz alta em vias com iluminação pública',
  'Art. 225 do CTB — Deixar de sinalizar obstáculo/perigo na via ou remover sinalização temporária',
  'Art. 226 do CTB — Deixar de retirar veículo do local após remoção do dispositivo de segurança',
  'Art. 227 do CTB — Usar buzina em situação/local/horário proibido (indicar inciso)',
  'Art. 228 do CTB — Usar no veículo equipamento de som em volume/frequência não autorizados',
  'Art. 229 do CTB — Usar aparelho de alarme/sinalização em desacordo com normas',
  'Art. 230, I, do CTB — Conduzir veículo com dispositivo antirradar',
  'Art. 230, II, do CTB — Conduzir veículo transportando passageiros em compartimento de carga',
  'Art. 230, III, do CTB — Conduzir veículo com dispositivo de iluminação/sinalização alterado',
  'Art. 230, IV, do CTB — Conduzir veículo sem qualquer uma das placas de identificação',
  'Art. 230, V, do CTB — Conduzir veículo não registrado e devidamente licenciado',
  'Art. 230, VI, do CTB — Conduzir veículo com placa ilegível/sem legibilidade/visibilidade',
  'Art. 230, VII, do CTB — Conduzir veículo com cor/característica alterada sem registro',
  'Art. 230, VIII, do CTB — Conduzir veículo sem documento de licenciamento quando obrigatório',
  'Art. 230, IX, do CTB — Conduzir veículo sem equipamento obrigatório ou com equipamento ineficiente/inoperante',
  'Art. 230, X, do CTB — Conduzir veículo com equipamento obrigatório em desacordo com o CONTRAN',
  'Art. 230, XI, do CTB — Conduzir veículo com descarga livre/silenciador defeituoso ou ausente',
  'Art. 230, XII, do CTB — Conduzir veículo com equipamento/sistema de iluminação/sinalização alterado',
  'Art. 230, XIII, do CTB — Conduzir veículo com registrador de velocidade/tempo viciado ou defeituoso',
  'Art. 230, XIV, do CTB — Conduzir veículo sem acionar limpador de para-brisa sob chuva',
  'Art. 230, XV, do CTB — Conduzir veículo sem equipamento de controle de emissão de gases/ruído',
  'Art. 230, XVI, do CTB — Conduzir veículo com equipamento de controle de emissão inoperante/defeituoso',
  'Art. 230, XVII, do CTB — Conduzir veículo com registrador de velocidade/tempo em desacordo com regulamentação',
  'Art. 230, XVIII, do CTB — Conduzir veículo em mau estado de conservação comprometendo segurança',
  'Art. 230, XIX, do CTB — Conduzir veículo sem acionar limpador de para-brisa',
  'Art. 230, XX, do CTB — Conduzir veículo sem portar autorização para condução de escolares',
  'Art. 230, XXI, do CTB — Conduzir veículo de carga com falta/defeito em equipamento obrigatório',
  'Art. 230, XXII, do CTB — Conduzir veículo com defeito no sistema de iluminação/sinalização',
  'Art. 230, XXIII, do CTB — Conduzir veículo em desacordo com autorização especial de trânsito',
  'Art. 231 do CTB — Transitar com veículo nas condições especificadas (indicar inciso: dimensão, carga, lotação, etc.)',
  'Art. 232 do CTB — Conduzir veículo sem documentos de porte obrigatório',
  'Art. 233 do CTB — Deixar de efetuar registro de veículo no prazo legal',
  'Art. 234 do CTB — Falsificar/adulterar documento de habilitação ou identificação do veículo',
  'Art. 235 do CTB — Conduzir pessoas/animais/carga nas partes externas do veículo',
  'Art. 236 do CTB — Rebocar outro veículo com cabo flexível ou corda, salvo emergência',
  'Art. 237 do CTB — Transitar com veículo em desacordo com especificações/inscrição/sinalização exigidas',
  'Art. 238 do CTB — Recusar entrega de documentos à autoridade/agente mediante recibo',
  'Art. 239 do CTB — Retirar do local veículo legalmente retido para regularização sem permissão',
  'Art. 240 do CTB — Deixar responsável de promover baixa de veículo irrecuperável ou desmontado',
  'Art. 241 do CTB — Deixar de atualizar cadastro de registro/licenciamento/habilitação',
  'Art. 242 do CTB — Fazer falsa declaração de domicílio para registro/licenciamento/habilitação',
  'Art. 243 do CTB — Deixar empresa seguradora de comunicar perda total e devolver placas/documentos',
  'Art. 244, I, do CTB — Conduzir motocicleta/motoneta/ciclomotor sem capacete ou vestuário exigido',
  'Art. 244, II, do CTB — Transportar passageiro sem capacete ou fora do assento adequado',
  'Art. 244, III, do CTB — Fazer malabarismo/equilibrar-se em uma roda',
  'Art. 244, IV, do CTB — Conduzir motocicleta com faróis apagados',
  'Art. 244, V, do CTB — Transportar criança menor de 10 anos ou sem condições de cuidar da própria segurança',
  'Art. 244, VI, do CTB — Rebocar outro veículo',
  'Art. 244, VII, do CTB — Conduzir sem segurar o guidom com ambas as mãos, salvo sinalização',
  'Art. 244, VIII, do CTB — Transportar carga incompatível com especificações da motocicleta',
  'Art. 244, IX, do CTB — Efetuar transporte remunerado de mercadorias sem autorização/equipamento exigido',
  'Art. 244, X, do CTB — Conduzir ciclomotor em via de trânsito rápido/rodovia não permitida ou sem acostamento',
  'Art. 244, XI, do CTB — Conduzir ciclomotor sem habilitação, registro/licenciamento ou equipamento obrigatório',
  'Art. 245 do CTB — Utilizar a via para depósito de mercadorias/materiais/veículos sem autorização',
  'Art. 246 do CTB — Deixar de sinalizar obstáculo à livre circulação/segurança de veículos e pedestres',
  'Art. 247 do CTB — Deixar de conduzir veículo de tração/propulsão humana/animal pelo bordo da pista',
  'Art. 248 do CTB — Transportar em veículo de passageiros carga excedente em desacordo com o CTB',
  'Art. 249 do CTB — Deixar de manter acesas luzes de posição sob chuva/neblina/cerração/noite',
  'Art. 250, I, do CTB — Deixar de manter luz baixa nas situações previstas (indicar alínea)',
  'Art. 250, II, do CTB — Deixar de manter luz de posição à noite ao parar para embarque/desembarque/carga',
  'Art. 250, III, do CTB — Deixar de manter luz de placa à noite',
  'Art. 251 do CTB — Utilizar luzes do veículo em desacordo com normas do CONTRAN (indicar inciso)',
  'Art. 252, I, do CTB — Dirigir com braço do lado de fora',
  'Art. 252, II, do CTB — Dirigir transportando pessoas/animais à esquerda ou entre braços/pernas',
  'Art. 252, III, do CTB — Dirigir com incapacidade física/mental temporária que comprometa segurança',
  'Art. 252, IV, do CTB — Dirigir usando calçado que não se firme nos pés ou comprometa pedais',
  'Art. 252, V, do CTB — Dirigir com apenas uma das mãos, salvo exceções legais',
  'Art. 252, VI, do CTB — Dirigir utilizando fones conectados a aparelho sonoro/telefone',
  'Art. 252, parágrafo único, do CTB — Dirigir segurando/manuseando telefone celular',
  'Art. 253 do CTB — Bloquear a via com veículo',
  'Art. 253-A do CTB — Usar veículo para interromper/restringir circulação sem autorização',
  'Art. 254, I, do CTB — Pedestre permanecer/andar na pista de rolamento fora das exceções',
  'Art. 254, II, do CTB — Pedestre cruzar pista em viaduto, ponte ou túnel, salvo permissão',
  'Art. 254, III, do CTB — Pedestre atravessar dentro da área de cruzamento sem permissão',
  'Art. 254, IV, do CTB — Pedestre usar via em agrupamento/evento sem licença, perturbando o trânsito',
  'Art. 254, V, do CTB — Pedestre andar fora da faixa/passarela/passagem própria',
  'Art. 254, VI, do CTB — Pedestre desobedecer à sinalização específica',
  'Art. 255 do CTB — Conduzir bicicleta em passeio proibido ou de forma agressiva'
];
$('#trafficInfractions').innerHTML = TRAFFIC_INFRACTIONS.map(item => `<option value="${item}"></option>`).join('');
const CIA_CITIES = {
  '1ª CIA (Teresina)': 'Teresina',
  '2ª CIA (Parnaíba)': 'Parnaíba',
  '3ª CIA (Picos)': 'Picos',
  '4ª CIA (Floriano)': 'Floriano'
};
['ROCAM', 'PLDROCAM'].forEach(group => {
  for (let number = 1; number <= 15; number++) {
    const prefix = `${group}${String(number).padStart(2, '0')}`;
    form.elements.teamPrefix.add(new Option(prefix, prefix));
  }
});

const formatDate = value => {
  if (!value) return '00/00/0000 (Dia da semana)';
  const date = new Date(`${value}T12:00:00`);
  const day = date.toLocaleDateString('pt-BR');
  const weekday = date.toLocaleDateString('pt-BR', { weekday: 'long' });
  return `${day} (${weekday[0].toUpperCase()}${weekday.slice(1)})`;
};
const formatTime = value => value ? `${value.replace(':', 'h')}min.` : '00h00min.';
const formatDocumentNumber = value => /^s\s*\/\s*n$/i.test((value || '').trim()) ? 'S/N' : (value || '').trim();
const initials = name => name.trim().split(/\s+/).filter(Boolean).map(n => n[0].toUpperCase()).join('. ') + (name.trim() ? '.' : '');
const values = type => $$(`[data-type="${type}"] input, [data-type="${type}"] select`).map(field => field.value.trim()).filter(Boolean);
const sentenceCase = value => value
  .split(/(\n\s*\n)/)
  .map(part => /\S/.test(part) && !/^\n/.test(part)
    ? part.trim().toLocaleLowerCase('pt-BR').replace(/^\p{L}/u, letter => letter.toLocaleUpperCase('pt-BR'))
    : part)
  .join('');
const operationText = value => {
  const clean = value.trim().replace(/^opera[cç][aã]o\s+/i, '');
  if (!clean) return '';
  if (/^(servi[cç]o\s+)?ordin[aá]rio$/i.test(clean)) return 'serviço ordinário';
  return `OPERAÇÃO ${clean.toLocaleUpperCase('pt-BR')}`;
};

function technicalNarrative(raw) {
  const facts = raw.trim().replace(/\s+/g, ' ');
  const lower = facts.toLocaleLowerCase('pt-BR');
  const materials = values('material');
  const people = $$('[data-type="person"]').map(row => {
    const [name] = $$('input', row);
    return name.value.trim() ? initials(name.value) : '';
  }).filter(Boolean);
  const has = (...terms) => terms.some(term => lower.includes(term));
  const arrested = has('preso', 'prisão', 'prendemos', 'voz de prisão', 'detido', 'capturado');
  const approached = has('abord', 'suspeito', 'indivíduo', 'individuo', 'cara');
  const firearm = has('armado', 'arma de fogo', 'revólver', 'revolver', 'pistola', 'munição', 'municao') || materials.some(item => /arma|rev[oó]lver|pistola|muni[cç][aã]o|calibre/i.test(item));
  const drugs = has('droga', 'entorpecente', 'maconha', 'cocaína', 'cocaina', 'crack', 'ice') || materials.some(item => /droga|maconha|coca[ií]na|crack|ice|entorpecente/i.test(item));
  const warrant = has('mandado', 'foragido', 'ordem judicial');
  const aggression = has('agress', 'lesão', 'lesao', 'ferido', 'sangue', 'violência', 'violencia');
  const reported = has('falou', 'informou', 'relatou', 'denúncia', 'denuncia', 'acionada', 'copom', 'transeunte');
  const materialText = materials.length ? materials.map(sentenceCase).join('; ') : '';
  const identified = people.length ? `, identificado pelas iniciais ${people.join(', ')}` : '';

  if (firearm && reported) {
    const seizure = materialText
      ? `Durante o procedimento, foram localizados e apreendidos os seguintes materiais: ${materialText}.`
      : 'Durante a busca pessoal e a varredura no perímetro, [informar se algum armamento, munição ou outro material foi localizado e indicar o local exato da localização].';
    const outcome = arrested
      ? `Diante dos fatos, foi dada voz de prisão ao abordado${identified}, que foi informado de seus direitos constitucionais e conduzido, juntamente com o material apreendido, à autoridade policial competente para a adoção dos procedimentos legais cabíveis.`
      : `Concluída a averiguação, [informar o resultado da abordagem e a providência adotada: liberação, condução, apreensão ou prisão]${identified}.`;
    return `A guarnição encontrava-se em patrulhamento ostensivo e preventivo quando foi solicitada por [informar se COPOM, transeunte ou denunciante identificado]. Conforme o relato recebido, um indivíduo do sexo masculino, com [inserir características físicas e vestimentas informadas], supostamente estaria portando uma arma de fogo nas imediações.

De posse das informações repassadas e com o objetivo de averiguar a veracidade dos fatos, a equipe deslocou-se de imediato ao local indicado. Nas proximidades, a guarnição visualizou um indivíduo cujas características [informar se coincidiam integral ou parcialmente com as repassadas], procedendo à aproximação com segurança.

Diante dos elementos objetivos informados e observados no local, foi dada voz de abordagem e realizada busca pessoal, em conformidade com os procedimentos técnicos operacionais. ${seizure}

${outcome}`;
  }

  if (warrant) {
    return `Após o recebimento das informações e a confirmação da existência de mandado judicial, a equipe iniciou diligências nos locais indicados com o objetivo de localizar o indivíduo${identified}.

Durante as diligências, o alvo foi localizado em [informar local e circunstâncias]. A equipe realizou a abordagem, confirmou a ordem judicial vigente e adotou os procedimentos de segurança previstos.

${arrested ? 'Foi dada voz de prisão ao indivíduo, que foi informado de seus direitos constitucionais e conduzido à autoridade policial competente para o cumprimento do mandado e demais providências legais cabíveis.' : '[Informar se houve cumprimento do mandado, condução ou se as diligências foram encerradas sem localização do alvo].'}`;
  }

  if (drugs) {
    return `Durante o patrulhamento, a equipe tomou conhecimento de possível ocorrência relacionada a substâncias entorpecentes. Diante das informações disponíveis, foram iniciadas diligências para averiguação dos fatos descritos pelo comunicante.

No local indicado, a equipe realizou a abordagem e os procedimentos de segurança pertinentes. ${materialText ? `Durante as buscas, foram localizados e apreendidos os seguintes materiais: ${materialText}.` : '[Descrever o local da busca, a substância encontrada, quantidade, acondicionamento e demais materiais relacionados].'}

${arrested ? `Diante dos fatos, foi dada voz de prisão ao envolvido${identified}, que foi conduzido, juntamente com o material apreendido, à autoridade policial competente para os procedimentos legais cabíveis.` : '[Informar a identificação dos envolvidos e a providência adotada ao final da ocorrência].'}`;
  }

  if (aggression) {
    return `A equipe foi acionada para averiguar uma ocorrência de possível agressão. De posse das informações iniciais, deslocou-se ao local indicado, onde realizou o levantamento das circunstâncias e buscou identificar a vítima, testemunhas e o possível autor.

No local, foi constatado o seguinte relato: ${sentenceCase(facts)}

Após a coleta das informações disponíveis, a equipe realizou as diligências pertinentes. [Informar atendimento médico, identificação ou localização do autor e demais providências adotadas].

Ao final, os dados foram registrados e [informar se os envolvidos foram orientados, conduzidos ou apresentados à autoridade policial competente].`;
  }

  const opening = reported ? 'Após receber as informações sobre a ocorrência, a equipe iniciou a averiguação dos fatos.' : 'Durante o patrulhamento ostensivo e preventivo, a equipe deparou-se com a situação relatada.';
  const procedure = approached ? 'Foram adotados os procedimentos de aproximação e segurança, com a identificação dos envolvidos e a verificação das circunstâncias apresentadas.' : 'A guarnição realizou as diligências necessárias, colheu as informações disponíveis e verificou as circunstâncias no local.';
  return `${opening}

Conforme informado: ${sentenceCase(facts)}

${procedure}${materialText ? ` Durante a ação, foram relacionados os seguintes materiais: ${materialText}.` : ''}

[Informar o desfecho da ocorrência, as orientações prestadas e eventual condução à autoridade competente].`;
}

function buildTeamBlock(prefix) {
  const selector = reportType === 'service' ? '#servicePersonList [data-type="servicePerson"]' : '#reportPersonList [data-type="reportPerson"]';
  const people = $$(selector).map(row => {
    const name = $('input', row).value.trim();
    return name ? `- ${name.toLocaleUpperCase('pt-BR')}` : '';
  }).filter(Boolean);
  return `*EQUIPE*\n- ${prefix || 'ROCAM00'}${people.length ? `\n${people.join('\n')}` : ''}`;
}

function buildReport() {
  const d = Object.fromEntries(new FormData(form));
  if (reportType === 'service') return buildServiceReport(d);
  if (reportType === 'traffic') return buildTrafficReport(d);
  const teamBlock = buildTeamBlock(d.teamPrefix);
  const preserveOccurrenceCase = reportType === 'occurrence';
  const formatDetail = value => preserveOccurrenceCase ? value.trim() : sentenceCase(value);
  const natures = values('nature').map(formatDetail);
  const materials = values('material').map(formatDetail);
  const recoveredMaterials = values('materialRecovered').map(formatDetail);
  const supports = values('support').map(formatDetail);
  const people = $$('[data-type="person"]').map(row => {
    const [name, age] = $$('input', row).map(i => i.value.trim());
    if (!name) return '';
    if (reportType === 'service') return `${sentenceCase(name)}${age ? ` - ${sentenceCase(age)}` : ''}.`;
    return `${initials(name)}${age ? ` - ${age} anos` : ''}.`;
  }).filter(Boolean);
  const victims = $$('[data-type="victim"]').map(row => {
    const [name, age] = $$('input', row).map(i => i.value.trim());
    return name ? `${initials(name)}${age ? ` - ${age} anos` : ''}.` : '';
  }).filter(Boolean);
  const address = `${sentenceCase(d.street || 'rua xxxxxxxx')}, n° ${d.number || 's/n'} - bairro ${sentenceCase(d.district || 'xxxxxx')}, cidade: ${d.city || 'xxxxxx'}/PI.`;
  const cia = (d.unit || 'xª CIA').replace(/\s*\([^)]*\)/, '');
  const normalizedOperation = d.occurrenceOperation
    ? operationText(d.occurrenceOperationName || '')
    : '';
  const employment = normalizedOperation && normalizedOperation !== 'serviço ordinário'
    ? `empregada na *${normalizedOperation}*`
    : `empregada no *Motopatrulhamento*${normalizedOperation === 'serviço ordinário' ? ', em *serviço ordinário*' : ''}`;
  const team = d.teamPrefix ? ` *${d.teamPrefix}*` : '';
  const intro = `Seguindo as determinações do Comandante do BPROCAM, *MAJOR MARCONI*, a equipe${team} da ${cia}/ROCAM, ${employment}, em ${d.city || 'cidade'}/PI, `;
  const history = d.history?.trim() ? d.history.trim() : 'descreva aqui a narrativa dos fatos.';
  if (reportType === 'occurrence') {
    const team = $$('[data-type="reportPerson"]').map((row, index) => {
      const name = $('input', row).value.trim();
      return name ? `${index + 1} - ${name}` : '';
    }).filter(Boolean);
    const fullAddress = `${[d.street, d.number].filter(Boolean).join(', ') || 'Endereço não informado'}, ${d.district || 'bairro não informado'}, ${d.city || 'cidade não informada'}/PI`;
    const historyText = history;
    return `*POLÍCIA MILITAR DO PIAUÍ*
*CPE*
*BATALHÃO ROCAM*
*${cia} - ${d.city || 'Teresina'}*

*RELATÓRIO DE OCORRÊNCIA*
*${d.teamPrefix || 'ROCAM XX'}* 🏍️

*Data:* ${d.date ? new Date(`${d.date}T12:00:00`).toLocaleDateString('pt-BR') : 'XX/XX/XXXX'} 📅
*Horário:* ${d.time || 'XX:XX'}H 🕒
*Endereço:* ${fullAddress} 📍

*PROTOCOLO:*
> 🔖 CICC: ${formatDocumentNumber(d.protocol) || 'Não informado'}
> 🗂️ B.O./TCO: ${formatDocumentNumber(d.boTco) || 'Não informado'}

*EQUIPE:* 👮 ${d.teamPrefix || 'ROCAMXX / PLDROCAMXX'}
${team.length ? team.join('\n') : 'Não informada'}

*Natureza:* 🚨
${natures.length ? natures.map(item => `> ${item}`).join('\n') : 'Não informada'}
*Preso/Apreendido:* ⛓️ ${people.length ? people.join(', ') : 'Não houve'}
*Vítima:* 👤 ${victims.length ? victims.join(', ') : 'Não houve'}
*Material apreendido:* 📦 ${materials.length ? materials.map(item => `${item} (apreendido)`).join('; ') : 'Não houve'}
*Material recuperado:* 🚘 ${recoveredMaterials.length ? recoveredMaterials.map(item => `${item} (recuperado)`).join('; ') : 'Não houve'}
*Apoio:* 🚓 ${supports.length ? supports.join('; ') : 'Não houve'}

*HISTÓRICO:* 📝
${historyText}

*REVISÃO:* ✅ Nome - Posto/Grad`;
  }
  const commonHeader = `*POLÍCIA MILITAR DO PIAUÍ*
*DEPARTAMENTO GERAL DE OPERAÇÕES - DGO*
*COMANDO DE POLICIAMENTO ESPECIALIZADO - CPE*

*${REPORT_TYPES[reportType || 'occurrence'].title}*

*${d.unit ? `${d.unit} / BPROCAM` : 'xª CIA (cidade x) / BPROCAM'}*

*PROTOCOLO:*
- ${formatDocumentNumber(d.protocol) || 'xxxx'}${d.boTco ? `\n- BO/TCO: ${formatDocumentNumber(d.boTco)}` : ''}

${teamBlock}

*DATA:*
- ${formatDate(d.date)}

*HORÁRIO:*
- ${formatTime(d.time)}

*ENDEREÇO:*
- ${address}`;
  const historyBlock = `*HISTÓRICO:*
${intro}${history[0]?.toLowerCase()}${history.slice(1)}`;
  let details;
  if (reportType === 'service') details = `*ATIVIDADES REALIZADAS:*
${natures.length ? natures.map(x => `- ${x};`).join('\n') : '- Não informadas;'}

*POLICIAIS EMPREGADOS:*
${people.length ? people.map(x => `- ${x}`).join('\n') : '- Não informados.'}

*RECURSOS EMPREGADOS:*
${materials.length ? materials.map(x => `- ${x};`).join('\n') : '- Não informados.'}`;
  else if (reportType === 'traffic') details = `*TIPO DE OCORRÊNCIA:*
${natures.length ? natures.map(x => `- ${x};`).join('\n') : '- Não informado;'}

*CONDUTORES / ENVOLVIDOS:*
${people.length ? people.map(x => `- ${x}`).join('\n') : '- Não houve.'}

*VEÍCULOS / DOCUMENTOS:*
${materials.length ? materials.map(x => `- ${x};`).join('\n') : '- Não houve.'}`;
  else details = `*NATUREZA:*
${natures.length ? natures.map(x => `- ${x};`).join('\n') : '- Não informada;'}

*PRESO/APREENDIDO:*
${people.length ? people.map(x => `- ${x}`).join('\n') : '- Não houve.'}

*VÍTIMA:*
${victims.length ? victims.map(x => `- ${x}`).join('\n') : '- Não houve.'}

*MATERIAIS APREENDIDOS:*
${materials.length ? materials.map(x => `- ${x};`).join('\n') : '- Não houve.'}`;
  return `${commonHeader}

${details}

${historyBlock}

*REVISÃO*: Nome - Posto/Grad

_Maj Marconi - Cmt do BPROCAM_

*POIS SÓ OS FORTES DE ESPÍRITO AQUI CONSEGUEM LUTAR* 🏍️ ⚡`;
}

function buildTrafficReport(d) {
  const natures = values('nature');
  const unit = d.unit ? `${d.unit} - BPROCAM` : '1ª CIA (Teresina) - BPROCAM';
  const cia = (d.unit || '1ª CIA').replace(/\s*\([^)]*\)/, '');
  const operationName = (d.trafficOperationName || '').trim().replace(/^opera[cç][aã]o\s+/i, '');
  const employment = d.trafficOperation
    ? `empregada na *OPERAÇÃO ${(operationName || 'NÃO INFORMADA').toLocaleUpperCase('pt-BR')}*`
    : 'empregada no *Motopatrulhamento*';
  const streetAddress = [d.street, d.number].filter(Boolean).join(' ').trim();
  const address = [streetAddress, d.district].filter(Boolean).join(', ') || 'Endereço não informado';
  const history = d.history?.trim() || 'Descreva a dinâmica da fiscalização e as medidas administrativas adotadas.';
  const trafficTime = d.time ? `${d.time.slice(0, 2)}H:${d.time.slice(3)}` : '00H:00';
  const teamBlock = buildTeamBlock(d.teamPrefix);
  return `*POLÍCIA MILITAR DO PIAUÍ*
*DEPARTAMENTO GERAL DE OPERAÇÕES - DGO*
*COMANDO DE POLICIAMENTO ESPECIALIZADO - CPE*

*RELATÓRIO DE TRÂNSITO*

*${unit}*

${teamBlock}

*PROTOCOLO:*
- CICC: ${formatDocumentNumber(d.protocol) || 'S/N'}
- B.O: ${formatDocumentNumber(d.boTco) || 'S/N'}

*DATA:*
- ${formatDate(d.date)}

*HORÁRIO:*
- ${trafficTime}

*ENDEREÇO:*
- ${address}

*NATUREZA:*
${natures.length ? natures.map(item => `- ${item}`).join('\n') : '- Não informada'}


*HISTÓRICO:*

Seguindo as determinações do Comandante do BPROCAM, *MAJOR MARCONI*, a equipe *${d.teamPrefix || 'ROCAM00'}* da ${cia}/ROCAM, ${employment}, em ${d.city || 'cidade'}/PI, ${history[0]?.toLocaleLowerCase('pt-BR')}${history.slice(1)}

*REVISÃO*: Nome - Posto/Grad

_Maj Marconi - Cmt do BPROCAM_

*POIS SÓ OS FORTES DE ESPÍRITO AQUI CONSEGUEM LUTAR!* 🏍️ ⚡`;
}

function buildServiceReport(d) {
  const unit = (d.unit || '4ª CIA (Floriano)').replace(/\s*\(([^)]+)\)/, ' - $1').toLocaleUpperCase('pt-BR');
  const team = d.teamPrefix || 'ROCAM00';
  const date = d.date ? new Date(`${d.date}T12:00:00`).toLocaleDateString('pt-BR') : '00/00/0000';
  const start = d.time || '00:00';
  const end = d.endTime || '00:00';
  const serviceHeading = d.serviceType === 'operation'
    ? `OPERAÇÃO ${(d.serviceOperationName || 'NÃO INFORMADA').replace(/^opera[cç][aã]o\s+/i, '').toLocaleUpperCase('pt-BR')}`
    : d.serviceType === 'planned' ? 'SERVIÇO PLANEJADA' : 'SERVIÇO ORDINÁRIO';
  const personnel = $$('[data-type="servicePerson"]').map((row, index) => {
    const name = $('input', row).value.trim();
    return name ? `${index + 1} - ${name.toLocaleUpperCase('pt-BR')}` : '';
  }).filter(Boolean);
  const stats = SERVICE_STATS.map(([key, label, references]) => {
    const enabled = $(`[data-stat="${key}"] .stat-check`).checked;
    let quantity = enabled ? ($(`[data-stat="${key}"] .stat-quantity`).value || '0') : '0';
    const details = enabled
      ? $$(`[data-stat="${key}"] .stat-reference`).map(input => input.value.trim()).filter(Boolean)
      : [];
    if (details.length && Number(quantity) < details.length) quantity = String(details.length);
    const formatted = String(Math.max(0, Number.parseInt(quantity, 10) || 0)).padStart(2, '0');
    const detailPrompt = ({
      firearms: 'informar modelo', drugs: 'informar tipo e peso em g ou kg',
      recovered: 'informar modelo e ano de fabricação', phones: 'informar modelo',
      tco: 'informar nº CICC', bo: 'informar nº CICC e B.O.',
      ait: 'informar artigos e incisos de cada multa'
    })[key];
    const emoji = ({
      people: '🧍', motorcycles: '🏍️', cars: '🚗', firearms: '🔫', ammunition: '💥',
      drugs: '🌿', recovered: '🚘', phones: '📱', cop: '📄', tco: '📋', bo: '🗂️',
      ait: '🚦', removal: '🚛', conducted: '⛓️'
    })[key] || '';
    const suffix = details.length ? ` (${details.join('; ')})` : (enabled && detailPrompt ? ` (${detailPrompt})` : '');
    return `> ${emoji} ${label}: ${formatted}${suffix}`;
  }).join('\n');
  const personnelLines = personnel.length ? personnel.join('\n') : '';
  return `*POLÍCIA MILITAR DO PIAUÍ*
*CPE*
*BATALHÃO ROCAM*
*${unit}*

*${serviceHeading}*
*${team}* 🏍️

*ENCERRAMENTO*

*Data:* ${date} 📅
*Horário:* ${start} ÀS ${end}H 🕒
*Local:* ${d.serviceLocation || 'Não informado'} 📍
${personnelLines ? `\n${personnelLines}\n` : ''}

Equipe *${team}* encerrando o serviço de motopatrulhamento conforme os seguintes dados:

*Abordagem*
${stats}`;
}

function updatePreview() {
  if (reportType === 'occurrence') updateOccurrenceHistoryPlaceholder();
  $('#preview').textContent = buildReport();
}

function updateOccurrenceHistoryPlaceholder() {
  const date = form.elements.date.value
    ? new Date(`${form.elements.date.value}T12:00:00`).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })
    : 'dia de mês de ano';
  const time = form.elements.time.value || 'XX:XX';
  const prefix = form.elements.teamPrefix.value || 'ROCAMXX/PLDROCAMXX';
  const members = $$('[data-type="reportPerson"] input').map(input => input.value.trim()).filter(Boolean);
  const composition = members.length ? members.join(', ') : '[composição da equipe]';
  const continuation = $('#occurrenceOperationCheck').checked
    ? `dando continuidade à ${operationText(form.elements.occurrenceOperationName.value || 'operação X').toLocaleLowerCase('pt-BR')}`
    : 'durante o serviço ordinário';
  const history = form.elements.history;
  const generated = `Seguindo as determinações do Comandante do BPROCAM, MAJOR MARCONI, ${continuation}, quando, no dia ${date}, por volta das ${time}h, a equipe ${prefix}, composta por ${composition}, durante serviço de motopatrulhamento`;
  if (!history.dataset.historyEdited && (!history.value || history.value === history.dataset.historySeed)) {
    history.value = generated;
    history.dataset.historySeed = generated;
    $('#charCount').textContent = generated.length;
  }
}

function addRow(type, data = []) {
  const list = $(`#${type}List`);
  $('.empty-row', list)?.remove();
  const row = document.createElement('div');
  row.className = `repeat-row ${type === 'person' || type === 'victim' ? '' : 'single'}`;
  row.dataset.type = type;
  const placeholders = REPORT_TYPES[reportType || 'occurrence'].placeholders;
  if (type === 'nature' && reportType === 'traffic') {
    row.innerHTML = `<select aria-label="Natureza da infração"><option value="">Selecione uma infração</option>${TRAFFIC_INFRACTIONS.map(item => `<option value="${item}"${item === data[0] ? ' selected' : ''}>${item}</option>`).join('')}</select><button type="button" class="remove-btn" aria-label="Remover">×</button>`;
  } else {
    row.innerHTML = type === 'person' || type === 'victim'
      ? `<input aria-label="Nome" placeholder="${placeholders[1]}" value="${data[0] || ''}"><input aria-label="Complemento" ${reportType === 'service' ? '' : 'type="number" min="0"'} placeholder="${placeholders[2]}" value="${data[1] || ''}"><button type="button" class="remove-btn" aria-label="Remover">×</button>`
      : `<input aria-label="${type}" placeholder="${type === 'nature' ? placeholders[0] : placeholders[3]}" value="${data[0] || ''}"><button type="button" class="remove-btn" aria-label="Remover">×</button>`;
  }
  list.append(row);
  $$('input, select', row).forEach(field => field.addEventListener('input', updatePreview));
  $('.remove-btn', row).addEventListener('click', () => { row.remove(); ensureEmpty(type); updatePreview(); });
}
function ensureEmpty(type) {
  const list = $(`#${type}List`);
  if (!list.children.length) list.innerHTML = '<div class="empty-row">Nenhum registro adicionado</div>';
}
['nature','person','victim','material','materialRecovered','support'].forEach(ensureEmpty);
$$('[data-add]').forEach(btn => btn.addEventListener('click', () => { addRow(btn.dataset.add); $(`#${btn.dataset.add}List input:last-of-type, #${btn.dataset.add}List select:last-of-type`)?.focus(); }));

function addServicePerson(value = '') {
  addPersonToList('servicePersonList', 'servicePerson', value);
}

function addReportPerson(value = '') {
  addPersonToList('reportPersonList', 'reportPerson', value);
}

function addPersonToList(listId, type, value = '') {
  const list = $(`#${listId}`);
  $('.empty-row', list)?.remove();
  const row = document.createElement('div');
  row.className = 'repeat-row single service-person-row';
  row.dataset.type = type;
  const examples = ['SGT ALPHA', 'CB BRAVO', 'SD CHARLE'];
  const placeholder = (type === 'servicePerson' || type === 'reportPerson')
    ? examples[list.children.length % examples.length]
    : 'Nome do policial';
  row.innerHTML = `<span class="person-order">${list.children.length + 1}</span><input aria-label="Policial" placeholder="${placeholder}" value="${type === 'servicePerson' ? value.toLocaleUpperCase('pt-BR') : value}"><button type="button" class="remove-btn" aria-label="Remover">×</button>`;
  list.append(row);
  $('input', row).addEventListener('input', event => {
    if (type === 'servicePerson') event.target.value = event.target.value.toLocaleUpperCase('pt-BR');
    updatePreview();
  });
  $('.remove-btn', row).addEventListener('click', () => { row.remove(); renumberPeople(listId, type); updatePreview(); });
}

function renumberServicePeople() {
  renumberPeople('servicePersonList', 'servicePerson');
}

function renumberPeople(listId, type) {
  const rows = $$(`#${listId} [data-type="${type}"]`);
  rows.forEach((row, index) => $('.person-order', row).textContent = index + 1);
  if (!rows.length) $(`#${listId}`).innerHTML = '<div class="empty-row">Nenhum policial adicionado</div>';
}

function addStatReference(statRow) {
  const list = $('.stat-references', statRow);
  const line = document.createElement('div');
  line.className = 'stat-reference-row';
  const hint = $('.stat-reference-head > span', statRow).textContent;
  line.innerHTML = `<input class="stat-reference" aria-label="${hint}" placeholder="${hint}"><button type="button" class="remove-btn" aria-label="Remover detalhe">×</button>`;
  list.append(line);
  syncStatQuantity(statRow);
  $('input', line).addEventListener('input', updatePreview);
  $('button', line).addEventListener('click', () => { line.remove(); syncStatQuantity(statRow); updatePreview(); });
  $('input', line).focus();
}

function syncStatQuantity(statRow) {
  const quantity = $('.stat-quantity', statRow);
  if (quantity) quantity.value = $$('.stat-reference-row', statRow).length;
}

function createServiceStats() {
  $('#serviceStats').innerHTML = '';
  SERVICE_STATS.forEach(([key, label, hasReferences]) => {
    const row = document.createElement('div');
    row.className = 'stat-row';
    row.dataset.stat = key;
    const detailHint = ({
      firearms: 'Modelo da arma', drugs: 'Tipo e peso em g ou kg', recovered: 'Modelo e ano de fabricação',
      phones: 'Modelo do celular', tco: 'Número CICC', bo: 'Número CICC e B.O.',
      ait: 'Artigo e inciso de cada multa'
    })[key];
    const supportsDetails = Boolean(hasReferences || detailHint);
    row.innerHTML = `<div class="stat-main"><label class="stat-toggle"><input type="checkbox" class="stat-check"><span></span><b>${label}</b></label><div class="stat-value" hidden><label>Quantidade<input type="number" min="1" class="stat-quantity" value="1"></label></div></div>${supportsDetails ? `<div class="stat-documents" hidden><div class="stat-reference-head"><span>${detailHint || 'Números CICC'}</span><button type="button" class="add-btn stat-add">＋ Adicionar detalhe</button></div><div class="stat-references"></div></div>` : ''}`;
    $('#serviceStats').append(row);
    const checkbox = $('.stat-check', row);
    checkbox.addEventListener('change', () => {
      $('.stat-value', row).hidden = !checkbox.checked;
      if (supportsDetails) {
        $('.stat-documents', row).hidden = !checkbox.checked;
        if (checkbox.checked && !$('.stat-reference', row)) addStatReference(row);
      }
      updatePreview();
    });
    $('.stat-quantity', row).addEventListener('input', updatePreview);
    if (supportsDetails) $('.stat-add', row).addEventListener('click', () => addStatReference(row));
  });
}

function updateServiceOperationField() {
  const isOperation = reportType === 'service' && form.elements.serviceType.value === 'operation';
  $('#serviceOperationField').hidden = !isOperation;
  form.elements.serviceOperationName.required = isOperation;
  if (!isOperation) form.elements.serviceOperationName.value = '';
}

function updateServiceTypeFromPrefix() {
  if (reportType !== 'service') return;
  const prefix = form.elements.teamPrefix.value.trim();
  if (/^(?:PDL|PLD)/i.test(prefix)) {
    form.elements.serviceType.value = 'planned';
    updateServiceOperationField();
  } else if (/^ROCAM/i.test(prefix)) {
    form.elements.serviceType.value = 'ordinary';
    updateServiceOperationField();
  }
}

function updateTrafficOperationField() {
  const enabled = reportType === 'traffic' && $('#trafficOperationCheck').checked;
  $('#trafficOperationNameField').hidden = !enabled;
  form.elements.trafficOperationName.required = enabled;
  if (!enabled) form.elements.trafficOperationName.value = '';
}

function updateOccurrenceOperationField() {
  const enabled = reportType === 'occurrence' && $('#occurrenceOperationCheck').checked;
  $('#occurrenceOperationNameField').hidden = !enabled;
  form.elements.occurrenceOperationName.required = enabled;
  if (!enabled) form.elements.occurrenceOperationName.value = '';
}

$('#addServicePerson').addEventListener('click', () => { addServicePerson(); $('#servicePersonList input:last-of-type')?.focus(); });
$('#addReportPerson').addEventListener('click', () => { addReportPerson(); $('#reportPersonList input:last-of-type')?.focus(); });
form.elements.serviceType.addEventListener('change', () => { updateServiceOperationField(); updatePreview(); });
form.elements.teamPrefix.addEventListener('change', () => { updateServiceTypeFromPrefix(); updatePreview(); });
$('#trafficOperationCheck').addEventListener('change', () => { updateTrafficOperationField(); updatePreview(); });
$('#occurrenceOperationCheck').addEventListener('change', () => { updateOccurrenceOperationField(); updatePreview(); });
createServiceStats();
renumberServicePeople();

function applyReportType(type) {
  reportType = type;
  const config = REPORT_TYPES[type];
  $('#reportPicker').hidden = false;
  $('#reportEditor').hidden = false;
  $('#stepOneLabel').textContent = config.step1;
  $('#stepTwoLabel').textContent = config.step2;
  $('#pageOneTitle').textContent = config.page1;
  $('#pageOneDescription').textContent = config.page1Help;
  $('#locationTitle').textContent = config.location;
  $('#pageTwoTitle').textContent = config.page2;
  $('#natureTitle').textContent = config.nature[0]; $('#natureHelp').textContent = config.nature[1];
  $('#personTitle').textContent = config.person[0]; $('#personHelp').textContent = config.person[1];
  $('#materialTitle').textContent = config.material[0]; $('#materialHelp').textContent = config.material[1];
  $('#historyTitle').textContent = config.history;
  const isService = type === 'service';
  const isTraffic = type === 'traffic';
  const isOccurrence = type === 'occurrence';
  $$('.service-only').forEach(element => element.hidden = !isService);
  $('#standardLocation').hidden = isService;
  $('#protocolField').hidden = isService;
  $('#boTcoField').hidden = isService;
  $('#protocolField > span').innerHTML = isTraffic ? 'Protocolo CICC' : 'Protocolo <b>*</b>';
  $('#boTcoField > span').textContent = isTraffic ? 'Número do B.O' : 'Número do BO/TCO';
  form.elements.protocol.placeholder = isTraffic ? 'S/N ou número do CICC' : 'Ex.: CICC/THE20260112345-123-OC-PM';
  form.elements.boTco.placeholder = isTraffic ? 'S/N ou número do B.O' : 'Ex.: 00202126/2026';
  $('#genericDetails').hidden = isService;
  $('#personSection').hidden = isTraffic;
  $('#personDivider').hidden = isTraffic;
  $('#victimSection').hidden = !isOccurrence;
  $('#victimDivider').hidden = !isOccurrence;
  $('#materialSection').hidden = isTraffic;
  $('#materialDivider').hidden = isTraffic;
  $('#recoveredMaterialSection').hidden = !isOccurrence;
  $('#recoveredMaterialDivider').hidden = !isOccurrence;
  $('#supportSection').hidden = !isOccurrence;
  $('#supportDivider').hidden = !isOccurrence;
  $('#serviceDetails').hidden = !isService;
  $('#standardTeamDetails').hidden = isService;
  $('#teamDivider').hidden = !isOccurrence;
  $('#standardHistoryFields').hidden = isService;
  $('#standardOperationField').hidden = true;
  $('#occurrenceOperationControl').hidden = !isOccurrence;
  $('#trafficOperationControl').hidden = !isTraffic;
  $('#serviceReview').hidden = !isService;
  form.elements.endTime.required = isService;
  form.elements.serviceLocation.required = isService;
  form.elements.serviceType.required = isService;
  form.elements.protocol.required = !isService && !isTraffic;
  form.elements.protocol.disabled = isService;
  form.elements.boTco.disabled = isService;
  form.elements.history.required = !isService;
  form.elements.operation.required = false;
  form.elements.operation.placeholder = 'Digite ordinário ou o nome da operação';
  $('#operationHelp').textContent = '“Ordinário” será exibido como serviço ordinário. Outros nomes serão precedidos por OPERAÇÃO.';
  form.elements.history.placeholder = isTraffic ? 'Ex.: Em patrulhamento na zona Centro Sul, no bairro Centro, a equipe deparou-se com...' : 'Continue o relato objetivo do fato e do encaminhamento...';
  ['street', 'district', 'city'].forEach(name => form.elements[name].required = !isService);
  $('.hero h1', $('#reportEditor')).innerHTML = `${config.title.replace('RELATÓRIO DE ', 'Relatório de ').toLocaleLowerCase('pt-BR').replace(/^./, c => c.toUpperCase())}.<br><em>Claro e padronizado.</em>`;
  $('#heroDescription').textContent = `Preencha os dados do relatório de ${config.noun} e gere um texto revisado e pronto para compartilhar.`;
  form.reset();
  delete form.elements.history.dataset.historyEdited;
  delete form.elements.history.dataset.historySeed;
  ['nature','person','victim','material','materialRecovered','support'].forEach(t => { $(`#${t}List`).innerHTML = ''; ensureEmpty(t); });
  $('#servicePersonList').innerHTML = '';
  renumberServicePeople();
  $('#reportPersonList').innerHTML = '';
  renumberPeople('reportPersonList', 'reportPerson');
  createServiceStats();
  updateServiceTypeFromPrefix();
  updateServiceOperationField();
  updateOccurrenceOperationField();
  updateTrafficOperationField();
  $('#charCount').textContent = form.elements.history.value.length;
  $('#newBtn').innerHTML = '<span>＋</span> Novo relatório';
  showPage(1);
  updatePreview();
  requestAnimationFrame(() => scrollElementVertically(form));
}

function showReportPicker() {
  reportType = null;
  $('#reportEditor').hidden = true;
  $('#reportPicker').hidden = false;
  document.activeElement?.blur();
  requestAnimationFrame(() => {
    const root = document.documentElement;
    const previousBehavior = root.style.scrollBehavior;
    root.style.scrollBehavior = 'auto';
    root.scrollTop = 0;
    document.body.scrollTop = 0;
    window.scrollTo(0, 0);
    requestAnimationFrame(() => { root.style.scrollBehavior = previousBehavior; });
  });
}

$$('[data-report]').forEach(card => card.addEventListener('click', () => applyReportType(card.dataset.report)));
$('.brand').addEventListener('click', e => { e.preventDefault(); showReportPicker(); });

function showPage(next) {
  page = Math.max(1, Math.min(3, next));
  $$('.form-page').forEach(el => el.classList.toggle('active', +el.dataset.page === page));
  $$('.step').forEach(el => el.classList.toggle('active', +el.dataset.step <= page));
  $('#pageCurrent').textContent = page;
  $('#backBtn').style.visibility = page === 1 ? 'hidden' : 'visible';
  $('#nextBtn').innerHTML = page === 3 ? 'Finalizar <span>✓</span>' : 'Continuar <span>→</span>';
  if (innerWidth < 700) scrollElementVertically(form);
}

function scrollElementVertically(element) {
  const offset = innerWidth < 620 ? 78 : 98;
  scrollTo({ top: element.getBoundingClientRect().top + scrollY - offset, left: 0, behavior: 'smooth' });
}
$('#nextBtn').addEventListener('click', () => {
  const current = $(`.form-page[data-page="${page}"]`);
  const invalid = $$('[required]:not([disabled])', current).find(field => {
    const hiddenContainer = field.closest('[hidden]');
    return !hiddenContainer && !field.value.trim();
  });
  if (invalid) { invalid.reportValidity(); invalid.focus(); return; }
  if (page < 3) showPage(page + 1); else { updatePreview(); showToast('Relatório finalizado e pronto!'); scrollElementVertically($('.preview-panel')); }
});
$('#backBtn').addEventListener('click', () => showPage(page - 1));
$$('.step').forEach(s => s.addEventListener('click', () => showPage(+s.dataset.step)));
form.addEventListener('input', e => {
  if (e.target.name === 'history') {
    e.target.dataset.historyEdited = 'true';
    delete e.target.dataset.aiGenerated;
    $('#charCount').textContent = e.target.value.length;
  }
  updatePreview();
});
form.addEventListener('focusout', e => {
  const field = e.target;
  if (!field.matches('input, textarea') || field.readOnly || field.type === 'number') return;
  if (field.name === 'protocol' || field.name === 'boTco') {
    field.value = formatDocumentNumber(field.value);
    updatePreview();
    return;
  }
  if (field.classList.contains('stat-reference')) {
    updatePreview();
    return;
  }
  if (field.closest('[data-type="servicePerson"]')) {
    field.value = field.value.toLocaleUpperCase('pt-BR');
    updatePreview();
    return;
  }
  if (field.closest('[data-type="reportPerson"]') && reportType === 'occurrence') return;
  const isPrisoner = field.closest('[data-type="person"]');
  const isException = isPrisoner || field.name === 'history' || field.name === 'serviceLocation';
  if (isException || !field.value.trim()) return;
  if (reportType === 'traffic' && (field.closest('[data-type="nature"]') || ['street', 'district', 'operation'].includes(field.name))) return;
  field.value = field.name === 'operation' ? operationText(field.value) : sentenceCase(field.value);
  if (field.name === 'history') $('#charCount').textContent = field.value.length;
  updatePreview();
});
form.elements.unit.addEventListener('change', e => {
  form.elements.city.value = CIA_CITIES[e.target.value] || '';
  updatePreview();
});

$('#spellcheckBtn').addEventListener('click', () => {
  const area = form.elements.history;
  if (!area.value.trim()) { area.focus(); showToast('Escreva a narrativa primeiro'); return; }
  const corrections = {
    'acompanhemento':'acompanhamento','agressao':'agressão','apreensao':'apreensão',
    'apreendido':'apreendido','cabiveis':'cabíveis','caracteristicas':'características','cocaina':'cocaína',
    'conducao':'condução','denuncia':'denúncia','diligencias':'diligências','encontrado':'encontrado',
    'enctrado':'encontrado','flagrancia':'flagrância','guarnicao':'guarnição','historico':'histórico',
    'individuo':'indivíduo','infracoes':'infrações','municao':'munição',
    'municoes':'munições','operacao':'operação','ocorrencia':'ocorrência','patruladno':'patrulhando',
    'patrulhamneto':'patrulhamento','policia':'polícia','prisao':'prisão','procedimentos':'procedimentos',
    'providencias':'providências','revolver':'revólver','substancia':'substância','substancias':'substâncias',
    'suspeicao':'suspeição','tatico':'tático','tecnica':'técnica','tecnico':'técnico','tauros':'Taurus',
    'trafico':'tráfico','transito':'trânsito','verificacao':'verificação','vitima':'vítima'
  };
  let count = 0;
  let text = area.value.replace(/\p{L}+/gu, word => {
    const replacement = corrections[word.toLocaleLowerCase('pt-BR')];
    if (!replacement || replacement === word) return word;
    count++;
    if (word === word.toLocaleUpperCase('pt-BR')) return replacement.toLocaleUpperCase('pt-BR');
    if (/^\p{Lu}/u.test(word)) return replacement[0].toLocaleUpperCase('pt-BR') + replacement.slice(1);
    return replacement;
  });
  text = text.replace(/\barma de foto\b/gi, match => { count++; return match[0] === 'A' ? 'Arma de fogo' : 'arma de fogo'; });
  area.value = text;
  $('#charCount').textContent = area.value.length;
  updatePreview();
  showToast(count ? `${count} correção${count > 1 ? 'ões' : ''} aplicada${count > 1 ? 's' : ''}` : 'Nenhum erro conhecido encontrado');
});

function showToast(message) { const t=$('#toast'); t.textContent=message; t.classList.add('show'); setTimeout(()=>t.classList.remove('show'),2200); }
$('#copyBtn').addEventListener('click', async () => { try { await navigator.clipboard.writeText(buildReport()); showToast('Relatório copiado para o WhatsApp!'); } catch { const t=document.createElement('textarea');t.value=buildReport();document.body.append(t);t.select();document.execCommand('copy');t.remove();showToast('Relatório copiado!'); } });
$('#downloadBtn').addEventListener('click', () => { const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([buildReport()],{type:'text/plain;charset=utf-8'}));a.download=`${reportType || 'relatorio'}-${form.elements.protocol.value || 'rascunho'}.txt`;a.click();URL.revokeObjectURL(a.href); });
$('#themeBtn').addEventListener('click', () => document.body.classList.toggle('light'));
$('#newBtn').addEventListener('click', showReportPicker);
