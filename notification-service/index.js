const amqp = require('amqplib');

async function main(){
	const connection = await amqp.connect('amqp://guest:guest@localhost:5672');
	const channel = await connection.createChannel();
	
	const queue = 'orders';
	await channel.assertQueue(queue, { durable: true});

	console.log('[NOTIFICATION] Awaiting messages on queue:', queue);
	channel.consume(queue, (msg) => {
		if (msg != null) {
		const content = msg.content.toString();
		console.log('[NOTIFICATION] Order received:', content);
		channel.ack(msg);
		}
	});
}


main().catch(console.error);

