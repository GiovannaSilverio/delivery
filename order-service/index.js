// Importa o framework Express (para criar o servidor web/API) e a biblioteca amqplib (para falar com o RabbitMQ)
const express = require('express');
const amqp = require('amqplib');

// Inicializa a aplicação Express
const app = express();

// Configura o Express para entender e converter automaticamente requisições que chegam com corpo em JSON (req.body)
app.use(express.json());

// Define a porta onde o servidor HTTP vai escutar as requisições
const PORT = 3000;

// Pega o endereço do RabbitMQ da variável de ambiente do Docker ou usa o endereço padrão na rede do Docker
const RABBITMQ_URL = process.env.RABBITMQ_URL || 'amqp://guest:guest@rabbitmq:5672';

// Nome exato da Exchange (deve ser o mesmo usado nos serviços de Pagamento e Notificação)
const EXCHANGE_NAME = 'delivery-exchange';

// Variável global que vai guardar o canal de comunicação aberto com o RabbitMQ
let channel;

// Função assíncrona responsável por conectar ao RabbitMQ e configurar a Exchange
async function connectRabbitMQ() {
  try {
    // Abre a conexão TCP com o servidor RabbitMQ
    const connection = await amqp.connect(RABBITMQ_URL);
    
    // Cria um canal lógico dentro da conexão para trafegar comandos e mensagens
    channel = await connection.createChannel();
    
    // Garante que a exchange 'delivery-exchange' exista. 
    // 'fanout' envia uma cópia da mensagem para todas as filas conectadas a ela (Pub/Sub).
    // 'durable: true' faz a exchange sobreviver a reinícios do RabbitMQ. Deve ser igual nos consumidores (Pagamento e Notificação), senão o RabbitMQ recusa a declaração com erro 406.
    await channel.assertExchange(EXCHANGE_NAME, 'fanout', { durable: true });
    
    console.log('[PEDIDOS] Conectado ao RabbitMQ e exchange pronta:', EXCHANGE_NAME);
  } catch (error) {
    // Se o RabbitMQ ainda estiver iniciando e recusar a conexão, exibe o erro e tenta novamente em 5 segundos
    console.error('[PEDIDOS] Falha ao conectar no RabbitMQ. Tentando novamente em 5s...', error.message);
    setTimeout(connectRabbitMQ, 5000);
  }
}

// Cria a rota HTTP POST /pedidos (porta de entrada para novos pedidos)
app.post('/pedidos', (req, res) => {
  // Verifica se o canal com o RabbitMQ já está ativo; se não estiver, retorna erro 503 (Serviço Indisponível)
  if (!channel) {
    return res.status(503).json({ erro: 'Serviço indisponível: RabbitMQ ainda não conectou.' });
  }

  // Monta o objeto do pedido usando os dados enviados no JSON (req.body) ou valores padrão caso falte algum campo
  const pedido = {
    id: req.body.id || Math.floor(Math.random() * 10000),
    cliente: req.body.cliente || 'Cliente Anônimo',
    item: req.body.item || 'Combo Padrão',
    valor: req.body.valor || 0,
    criadoEm: new Date().toISOString()
  };

  // Converte o objeto JavaScript em texto JSON e depois em um Buffer (bytes binários), formato exigido pelo RabbitMQ
  const mensagemBuffer = Buffer.from(JSON.stringify(pedido));

  // Publica a mensagem na exchange 'delivery-exchange'. 
  // O segundo parâmetro ('') é a routing key, que fica vazia porque exchanges 'fanout' ignoram chaves.
  channel.publish(EXCHANGE_NAME, '', mensagemBuffer, { persistent: true});

  console.log('[PEDIDOS] Novo pedido publicado na exchange:', pedido);

  // Responde imediatamente ao cliente com status HTTP 201 (Created), sem precisar esperar pagamento ou notificação
  return res.status(201).json({
    mensagem: 'Pedido recebido e enviado para processamento!',
    pedido
  });
});

// Inicia o servidor HTTP na porta 3000 e, logo em seguida, dispara a conexão com o RabbitMQ
app.listen(PORT, () => {
  console.log(`[PEDIDOS] Servidor HTTP rodando na porta ${PORT}`);
  connectRabbitMQ();
});
