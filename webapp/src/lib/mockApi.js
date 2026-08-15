/**
 * Camada de acesso a dados do fluxo de autenticação.
 *
 * `fetchAddressByCep` chama o ViaCEP de verdade (API pública, sem chave) porque
 * o requisito pede autocomplete real de endereço. As demais funções são
 * placeholders que simulam latência de rede e devem ser trocadas pelas
 * chamadas reais ao backend quando ele existir — a assinatura (parâmetros e
 * formato da Promise resolvida/rejeitada) já está pronta para isso.
 */

const FAKE_LATENCY_MS = 700;

function delay(ms = FAKE_LATENCY_MS) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * @param {{ email: string, password: string }} credentials
 * @returns {Promise<{ token: string, name: string }>}
 */
export async function login({ email, password }) {
  await delay();
  if (password.length < 6) {
    throw new Error('E-mail ou senha inválidos.');
  }
  return { token: 'mock-token', name: email.split('@')[0] };
}

/**
 * Cria a conta do dono + o estabelecimento novo.
 * @param {object} payload dados coletados no SignupOwnerForm
 * @returns {Promise<{ id: string }>}
 */
export async function createOwnerAccount(payload) {
  await delay(1000);
  return { id: 'store-mock-id' };
}

/**
 * Vincula um funcionário a um estabelecimento existente.
 * @param {object} payload dados coletados no SignupEmployeeForm
 * @returns {Promise<{ id: string }>}
 */
export async function joinAsEmployee(payload) {
  await delay(1000);
  return { id: 'employee-mock-id' };
}

/**
 * Busca endereço a partir de um CEP via ViaCEP.
 * @param {string} cepDigits CEP com 8 dígitos, sem máscara
 * @returns {Promise<{ street: string, district: string, city: string, state: string } | null>} null se o CEP não existir
 */
export async function fetchAddressByCep(cepDigits) {
  const res = await fetch(`https://viacep.com.br/ws/${cepDigits}/json/`);
  if (!res.ok) throw new Error('Falha ao consultar o CEP.');
  const data = await res.json();
  if (data.erro) return null;
  return { street: data.logradouro, district: data.bairro, city: data.localidade, state: data.uf };
}

/**
 * Valida um código (ou link) de convite e retorna a qual estabelecimento ele
 * pertence, para o funcionário confirmar visualmente antes de finalizar o
 * cadastro (SignupEmployeeForm mostra `businessName` antes de habilitar o
 * envio). Chamada no onBlur do campo — por isso deve resolver rápido.
 *
 * TODO(pendente): implemente a validação mock. Sugestões de design:
 * - defina uma pequena "base" de convites válidos (ex: um objeto/array com
 *   código, nome do estabelecimento e um status como 'active' | 'expired');
 * - normalize `code` (trim/uppercase) antes de comparar;
 * - se vier um link colado em vez de um código curto, extraia o código dele
 *   (ex: pegando o último segmento da URL);
 * - diferencie "código não encontrado" de "código expirado" no `reason`,
 *   já que o formulário precisa mostrar mensagens diferentes para cada caso;
 * - simule latência de rede com um pequeno delay antes de resolver.
 *
 * @param {string} code código ou link de convite digitado/colado pelo funcionário
 * @returns {Promise<{ valid: boolean, businessName?: string, reason?: string }>}
 */
export async function validateInviteCode(code) {
  // TODO(pendente): implemente a validação mock aqui.
}
