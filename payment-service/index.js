const amqp = require('amqplib');

/*Retry function for when it attempts to connect without a ready RabbitMQ broker*/
async function connectWithRetry(url, attempts = 10){
	for (let i = 1; i <=attempts; i++){
		try{
			return await amqp.connect(url);
		} catch (err) {
			console.log(`[RETRY] RabbitMQ not ready (${i}/${attempts}), retrying in 3s...`);
			await new Promise(r => setTimeout(r, 3000));
		}
	}
	throw new Error('Could not connect to RabbitMQ')
}

async function main(){
	const connection = await connectWithRetry('amqp://guest:guest@rabbitmq:5672');
	const channel = await connection.createChannel();
	
	const exchangeName = 'delivery-exchange';
	const queueName = 'payments';
	await channel.assertExchange(exchangeName, 'fanout', { durable: true});

	const {queue} = await channel.assertQueue(queueName, {durable: true});
	
	channel.bindQueue(queue, exchangeName, '');

	console.log('[PAYMENT] Awaiting messages on queue:', queueName);
	channel.consume(queue, (msg) => {
		if (msg != null) {
		const order = JSON.parse(msg.content.toString());
		console.log(`[PAYMENT] Charging R$ ${order.valor} from customer ${order.cliente} order ${order.id}`);
		console.log(`[STOCK] Deducting 1 unit of "${order.item}"`);
		channel.ack(msg);
		}
	});
}


main().catch(console.error);

