export default {
  title: 'Informações legais',
  summary: 'Navegação, privacidade e utilização do dispositivo.',
  draft: 'Rascunho não aprovado',
  date: 'Última revisão editorial',
  operator: 'Operador',
  controller: 'Responsável pelo tratamento',
  reserved: 'Todos os direitos reservados',
  scroll: 'O Astro pode guardar a posição de deslocamento no histórico e em sessionStorage durante a sessão do separador para a restaurar ao voltar.',
  theme: 'O tema segue o sistema sem guardar escolhas.',
  limit: 'Nas rotas dinâmicas cada instância conta pedidos por IP em memória e rejeita temporariamente excessos (HTTP 429). Intervalo em segundos',
  terms: {
    title: 'Termos e condições',
    parts: [
      ['Objeto e âmbito', 'Consulta pública das páginas deste site.'],
      ['Condições de utilização', 'Respeite os direitos de terceiros e não interfira no serviço.'],
      ['Conteúdos e propriedade intelectual', 'Uma eventual licença do código não regula o acesso ao serviço nem confere por si só direitos sobre conteúdos ou marcas.'],
      ['Disponibilidade e responsabilidade', 'Podem ocorrer interrupções. Mantêm-se os direitos legais irrenunciáveis.'],
      ['Alterações e contacto', 'Consulte a data de revisão e contacte o operador acima.'],
    ],
  },
  privacy: {
    title: 'Aviso de privacidade',
    parts: [
      ['Responsável e contacto', 'Para exercer os seus direitos, use o contacto do responsável acima.'],
      ['Dados, finalidades e bases jurídicas', 'O navegador envia ao servidor o IP e o caminho pedido para entregar a página. Sem esse pedido não há apresentação.'],
      ['Destinatários e transferências', 'O alojamento recebe o pedido. Serviços externos recebem pedidos próprios ao seguir os seus links.'],
      ['Conservação', 'A transmissão dura até à resposta. Os registos do servidor exigem análise separada.'],
      ['Direitos e reclamações', 'Indique o pedido e os elementos para localizar os dados. O RGPD prevê acesso, retificação, apagamento, limitação e, se aplicável, oposição, portabilidade e retirada do consentimento sem efeito retroativo. Resposta num mês, prorrogável por mais dois com justificação no primeiro. Pode reclamar junto da autoridade da residência, trabalho ou local da infração na UE.'],
      ['Decisões automatizadas', 'A aplicação não cria perfis nem toma decisões automatizadas com efeitos jurídicos ou semelhantes significativos.'],
    ],
  },
  cookies: {
    title: 'Cookies e armazenamento local',
    parts: [
      ['O que utilizamos', 'A navegação dispensa guardar preferências no navegador.'],
      ['Inventário', 'O código revisto não revelou cookies HTTP nem utilização de localStorage. A infraestrutura exige revisão separada.'],
      ['Como gerir preferências', 'Bloqueie ou apague os dados do site no navegador. Isto não elimina registos do servidor.'],
    ],
  },
} as const;
