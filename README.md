# Plataforma de Delivery Orientada a Eventos (Sistemas Distribuídos)

Protótipo funcional de uma arquitetura distribuída baseada em microsserviços e mensageria assíncrona (**Pub/Sub**), utilizando **Docker Compose**, **RabbitMQ** e **Node.js (Express)**.

---

## Arquitetura do Sistema

O projeto é composto por 4 contêineres conectados em uma rede virtual interna gerenciada pelo Docker Compose:

- **RabbitMQ (`rabbitmq:3-management`):** Message Broker responsável pelo roteamento via exchange `delivery-exchange` (`fanout`) e retenção persistente de mensagens nas filas `payments` e `notifications`.
  - **Porta `5672`:** Protocolo AMQP utilizado para comunicação entre os microsserviços e scripts de teste.
  - **Porta `15672`:** Interface web administrativa (*Management UI*).
- **Serviço de Pedidos (`order-service`):** API HTTP em Express (porta `3000`) que recebe requisições `POST /pedidos` e publica os eventos na `delivery-exchange`.
- **Serviço de Pagamento (`payment-service`):** Consumidor que escuta a fila `payments`, processa os pagamentos de forma assíncrona e suporta escalabilidade horizontal.
- **Serviço de Notificação (`notification-service`):** Consumidor que escuta a fila `notifications` e registra o envio de avisos ao cliente.

---

## Pré-requisitos

- [Git](https://git-scm.com/)
- [Docker](https://docs.docker.com/get-docker/) e [Docker Compose](https://docs.docker.com/compose/)
- [Node.js](https://nodejs.org/) (necessário apenas no host para executar o script de teste de carga)

---

## Como rodar o projeto

1. **Clone o repositório e acesse a pasta raiz:**
   ```bash
   git clone https://github.com/GiovannaSilverio/delivery.git
   cd projeto-delivery
   ```

2. **Construa as imagens e inicie todos os contêineres em segundo plano:**
   ```bash
   docker compose up -d --build
   ```

3. **Verifique o status dos serviços:**
   ```bash
   docker compose ps
   ```
   Todos os contêineres devem estar com o status `Up` (e o `rabbitmq` como `healthy`).

4. **Acesse o painel administrativo do RabbitMQ:**
   Abra `http://localhost:15672` no navegador e faça login com usuário `guest` e senha `guest`.

---

## Testes e Demonstrações

### 1. Envio individual de pedido (Pub/Sub)
Envie uma requisição HTTP para a API de pedidos:
```bash
curl -X POST http://localhost:3000/pedidos \
  -H "Content-Type: application/json" \
  -d '{"id": 1, "cliente": "Giovanna", "item": "Pizza Margherita", "valor": 45.00}'
```
Para acompanhar o processamento em tempo real nos contêineres:
```bash
docker compose logs -f
```

### 2. Teste de Carga
Instale a dependência na raiz do projeto e execute o script de carga:
```bash
npm install
node tests/load-test.js
```

### 3. Teste de Tolerância a Falhas
Valida a retenção de mensagens na fila enquanto o consumidor está indisponível e o processamento após a recuperação:
```bash
bash tests/failure-test.sh
```


## Como parar o projeto

Para encerrar e remover todos os contêineres e a rede virtual criada:
```bash
docker compose down
```
