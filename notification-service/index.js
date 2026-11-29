const amqp = require('amqplib');

async function main(){
	const connection = await amqp.connect('amqp://guest:guest@localhost:5672');
	const channel = await connection.createChannel();
	
	const exchangeName = 'delivery-exchange';
	const queueName = 'notifications';
	await channel.assertExchange(exchangeName, 'fanout', { durable: false});

	const {queue} = await channel.assertQueue(queueName, {durable: true});
	
	channel.bindQueue(queue, exchangeName, '');

	console.log('[NOTIFICATION] Awaiting messages on queue:', queueName);
	channel.consume(queue, (msg) => {
		if (msg != null) {
		const content = msg.content.toString();
		console.log('[NOTIFICATION] Order received through exchange:', content);
		channel.ack(msg);
		}
	});
}


main().catch(console.error);

