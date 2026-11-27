# Plataforma de Delivery Orientada a Eventos (Sistemas Distribuídos)

Protótipo funcional de uma arquitetura distribuída baseada em microsserviços e mensageria assíncrona (**Pub/Sub**), utilizando **Docker Compose**, **RabbitMQ** e **Node.js (Express)**.

---

## Arquitetura Atual (Etapa 1 - Infraestrutura Base)

No momento, o repositório conta com a infraestrutura base do **Message Broker (RabbitMQ)** containerizada:

* **RabbitMQ (`rabbitmq:3-management`):** Servidor de mensageria responsável pelo roteamento e persistência de eventos entre os futuros microsserviços.
  * **Porta `5672`:** Comunicação binária via protocolo AMQP (utilizada pelas aplicações Node.js).
  * **Porta `15672`:** Interface web administrativa (*Management UI*).

---

## Pré-requisitos

Para executar este projeto localmente, você precisa ter instalado na sua máquina:

* [Git](https://git-scm.com/)
* [Docker](https://docs.docker.com/get-docker/) e [Docker Compose](https://docs.docker.com/compose/)

---

## Como rodar o projeto

1. **Clone o repositório:**
   ```bash
   git clone https://github.com/GiovannaSilverio/delivery.git
   cd projeto-delivery
   ```

2. **Suba o contêiner do RabbitMQ:**
   ```bash
   docker compose up -d
   ```

3. **Verifique se o serviço está saudável (`healthy`):**
   ```bash
   docker compose ps
   ```

4. **Acesse o painel visual do RabbitMQ:**
   Abra o navegador e acesse: [http://localhost:15672](http://localhost:15672)
   * **Usuário:** `guest`
   * **Senha:** `guest`

---

## Como parar o projeto

Para encerrar e remover o contêiner em execução:

```bash
docker compose down
```
