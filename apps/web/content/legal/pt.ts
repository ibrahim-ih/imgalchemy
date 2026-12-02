import type { LegalContent } from './types.ts';

const pt: LegalContent = {
  privacy: {
    title: 'Política de privacidade',
    description:
      'O que acontece com suas imagens: conversão no seu dispositivo, servidor seguro, exclusão em até 1 hora, um cookie funcional e nenhum rastreamento.',
    intro:
      'O ImgAlchemy não tem contas, não pede nenhum e-mail e não vende nada. Esta página explica exatamente o que acontece com suas imagens e com os poucos dados de que o serviço precisa para funcionar. O ImgAlchemy é um projeto de código aberto pessoal, sem fins comerciais; o código é público em {repo}.',
    sections: [
      {
        heading: 'Suas imagens',
        body: [
          'A maioria das conversões acontece inteiramente no seu navegador: o arquivo é lido e convertido no seu dispositivo e nunca é enviado para nós. Para cada arquivo, o conversor mostra se ele fica no seu dispositivo ou se precisa do nosso servidor seguro.',
          'Alguns formatos não podem ser convertidos em um navegador (RAW de câmera, PSD, PDF, HEIC fora do Safari, saída em JPEG XL…). Nesses casos, pedimos sua autorização antes de enviar qualquer coisa. Se você aceitar, o arquivo vai por uma conexão criptografada até nosso servidor, é convertido na hora e:',
          {
            list: [
              'o arquivo original é excluído assim que a conversão termina;',
              'o arquivo convertido é excluído em no máximo {ttl} minutos, e você pode excluí-lo na hora com o botão de excluir do cartão dele;',
              'os arquivos são guardados com nomes aleatórios, nunca com o nome original, e ninguém olha para eles;',
              'a localização, os dados da câmera e os demais metadados são removidos do arquivo convertido.',
            ],
          },
          'Não reivindicamos nenhum direito sobre suas imagens e nunca as usamos para nada além da conversão que você pediu: nada de análise, treinamento ou compartilhamento.',
        ],
      },
      {
        heading: 'Dados necessários para o serviço',
        body: [
          'Para proteger o servidor contra abusos, seu endereço IP é usado na memória durante um minuto para limitar o número de requisições. O limite gratuito de {quota} conversões por dia no servidor é contado com um hash do seu endereço IP combinado com um segredo que muda todos os dias, então ele não permite chegar até você nem ligar suas visitas de um dia para o outro.',
          'Os registros do nosso servidor guardam erros e eventos técnicos. Eles nunca contêm seus arquivos, os nomes deles, links de download ou seu endereço IP.',
        ],
      },
      {
        heading: 'Cookies e armazenamento no seu navegador',
        body: [
          'O ImgAlchemy usa um único cookie, NEXT_LOCALE, e só se você escolher um idioma pelo botão de idioma. Ele guarda essa escolha por um ano. É estritamente funcional, por isso não há banner de cookies. Não há cookies de publicidade nem de rastreamento.',
          'Seu navegador também guarda, somente no seu dispositivo, suas configurações de conversão, o último formato escolhido, seu tema claro ou escuro e, durante a sessão, sua autorização para usar o servidor seguro. Você pode apagar esses dados a qualquer momento nas configurações do navegador.',
        ],
      },
      {
        heading: 'Medição de audiência e relatórios de erros',
        body: [
          'Podemos contar visitas e o uso dos recursos (por exemplo, “uma conversão de PNG em WebP foi feita”) com um serviço de análise que não usa cookies, não guarda endereços IP e só nos dá números agregados. Nomes de arquivos e qualquer coisa que possa identificar você nunca são enviados.',
          'Quando o site ou o servidor apresenta um erro, um relatório técnico (o erro, a página, a versão do navegador) pode ser enviado ao nosso serviço de monitoramento de erros para que possamos corrigi-lo. Esses relatórios não contêm arquivos, nomes de arquivos nem endereços IP.',
        ],
      },
      {
        heading: 'Fornecedores',
        body: [
          'Estas empresas tratam dados em nosso nome, apenas para prestar o serviço. A tabela abaixo mostra cada uma com o país onde os dados são tratados.',
        ],
        processors: true,
      },
      {
        heading: 'Base legal e seus direitos',
        body: [
          'Pelo RGPD (e pela LGPD no Brasil), a conversão no nosso servidor se baseia no seu pedido (você inicia e autoriza), e a proteção contra abusos, as estatísticas e os relatórios de erros no nosso legítimo interesse em oferecer um serviço confiável.',
          'Como não guardamos contas nem perfis, em geral não temos nenhum dado que identifique você. Mesmo assim, você tem direito de acessar, corrigir e excluir seus dados e de se opor ao tratamento: escreva para {email}. Você também pode apresentar uma reclamação à autoridade de proteção de dados (no Brasil, a ANPD; na França, a CNIL).',
        ],
      },
      {
        heading: 'Alterações',
        body: [
          'Se esta política mudar, a nova versão é publicada aqui com a data. Última atualização: {updated}.',
        ],
      },
    ],
  },
  terms: {
    title: 'Termos de uso',
    description:
      'As regras de uso do ImgAlchemy: um conversor de imagens gratuito e sem conta, seus direitos sobre seus arquivos, uso justo do servidor e nossos limites.',
    intro:
      'O ImgAlchemy é um conversor de imagens gratuito, sem conta e sem assinatura. Ao usá-lo, você aceita estes termos, que fizemos questão de manter simples.',
    sections: [
      {
        heading: 'O serviço',
        body: [
          'O ImgAlchemy converte imagens entre formatos, no seu navegador quando possível e, caso contrário, no nosso servidor seguro. Ele é oferecido de graça, sem cadastro, sem anúncios e sem opções pagas.',
          'As conversões no servidor são limitadas a arquivos de {maxMb} MB e a {quota} conversões por dia por conexão. As conversões feitas no seu navegador não têm limite.',
        ],
      },
      {
        heading: 'Seus arquivos',
        body: [
          'Você mantém todos os direitos sobre os arquivos que converte; não reivindicamos nenhum. É sua responsabilidade ter o direito de usá-los. Os arquivos enviados ao nosso servidor são excluídos como descreve a política de privacidade, em no máximo {ttl} minutos: guarde suas próprias cópias.',
        ],
      },
      {
        heading: 'Uso justo',
        body: [
          'Pedimos que você não:',
          {
            list: [
              'converta conteúdos ilegais ou que violem direitos de outras pessoas;',
              'tente burlar os limites, sobrecarregar o servidor ou automatizar requisições em grande escala;',
              'ataque o serviço, a segurança dele ou os arquivos de outras pessoas.',
            ],
          },
          'Podemos bloquear sem aviso o acesso de uma conexão que desrespeite essas regras.',
        ],
      },
      {
        heading: 'Sem garantia',
        body: [
          'Fazemos o possível para oferecer conversões fiéis e confiáveis, mas o serviço é fornecido como está, sem garantia de disponibilidade nem de resultado. Alguns arquivos podem não ser convertidos, e uma conversão pode mudar a aparência de uma imagem (formatos com perdas, cores, metadados).',
          'Na medida permitida pela lei, não nos responsabilizamos por danos indiretos, perda de dados ou lucros cessantes resultantes do uso do serviço. Nada nestes termos limita os direitos que você tem como consumidor.',
        ],
      },
      {
        heading: 'Código aberto',
        body: [
          'O ImgAlchemy é um projeto de código aberto pessoal, sem fins comerciais, mantido por uma pessoa física e não por uma empresa. O código-fonte é publicado sob a licença MIT em {repo}: qualquer pessoa pode conferir como ele funciona. O nome e o logotipo do ImgAlchemy não estão cobertos por essa licença.',
        ],
      },
      {
        heading: 'Alterações e lei aplicável',
        body: [
          'Estes termos podem mudar; a versão publicada aqui vale a partir da data dela. Última atualização: {updated}. Eles são regidos pela lei francesa. Para qualquer dúvida, escreva para {email}.',
        ],
      },
    ],
  },
  local: {
    privacy: {
      0: [
        'Todas as conversões acontecem inteiramente no seu navegador: o arquivo é lido e convertido no seu dispositivo e nunca é enviado para nós. Não há upload, então não há nada para guardarmos, olharmos ou excluirmos.',
        'A localização, os dados da câmera e os demais metadados são removidos do arquivo convertido.',
        'Alguns formatos precisam de mais do que um navegador consegue fazer (RAW de câmera, PSD, PDF, HEIC fora do Safari, saída em JPEG XL). Eles aparecem como disponíveis em breve e, enquanto isso, nada é enviado para lugar nenhum.',
      ],
      1: [
        'O ImgAlchemy não tem nenhum servidor que receba seus arquivos. Como em qualquer site, as páginas são entregues pela nossa hospedagem e pela rede dela, que tratam dados técnicos como seu endereço IP apenas para exibir as páginas e protegê-las contra ataques.',
      ],
      2: [
        'O ImgAlchemy usa um único cookie, NEXT_LOCALE, e só se você escolher um idioma pelo botão de idioma. Ele guarda essa escolha por um ano. É estritamente funcional, por isso não há banner de cookies. Não há cookies de publicidade nem de rastreamento.',
        'Seu navegador também guarda, somente no seu dispositivo, suas configurações de conversão, o último formato escolhido e seu tema claro ou escuro. Você pode apagar esses dados a qualquer momento nas configurações do navegador.',
      ],
      5: [
        'Pelo RGPD (e pela LGPD no Brasil), as estatísticas e os relatórios de erros se baseiam no nosso legítimo interesse em oferecer um serviço confiável. Nunca tratamos suas imagens.',
        'Como não guardamos contas nem perfis, não temos nenhum dado que identifique você. Mesmo assim, você tem direito de acessar, corrigir e excluir seus dados e de se opor ao tratamento: escreva para {email}. Você também pode apresentar uma reclamação à autoridade de proteção de dados (no Brasil, a ANPD; na França, a CNIL).',
      ],
    },
    terms: {
      0: [
        'O ImgAlchemy converte imagens entre formatos no seu navegador. Ele é oferecido de graça, sem cadastro, sem anúncios, sem opções pagas e sem limite.',
        'Alguns formatos que precisam de um servidor (RAW de câmera, PSD, PDF, saída em JPEG XL…) chegam em breve.',
      ],
      1: [
        'Você mantém todos os direitos sobre os arquivos que converte; não reivindicamos nenhum. É sua responsabilidade ter o direito de usá-los. Seus arquivos ficam no seu dispositivo: nunca os recebemos.',
      ],
    },
  },
};

export default pt;
