const amqp = require("amqplib");
(async () => {
	const url = process.env.AMQP_URL || "amqp://guest:guest@localhost:5672";
	const conn = await amqp.connect(url);
	const ch = await conn.createChannel();
	const exchangeName = 'delivery-exchange';
	await ch.assertExchange(exchangeName, 'fanout', {durable:true});
	ch.publish(exchangeName, '', Buffer.from(JSON.stringify({item: "test", qty:1})));
	console.log("Sent test message to exchange:", exchangeName);
	setTimeout(() => conn.close(), 1000);

})();
