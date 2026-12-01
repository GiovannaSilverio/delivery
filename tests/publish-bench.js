const amqp = require("amqplib");

(async () => {
	const N = Number(process.argv[2] || 1000);
	const url = process.env.AMQP_URL || "amqp://guest:guest@localhost:5672";
	const conn = await amqp.connect(url);
	const ch = await conn.createChannel();
	const exchangeName = "delivery-exchange";
	await ch.assertExchange(exchangeName, "fanout", {durable: true});

	const start = Date.now();
	for(let i = 0; i < N; i++){
		ch.publish(exchangeName, "", Buffer.from(JSON.stringify({id: i, item: "load", qty: 1})), {persistent: true});
	}
	const elapsed = (Date.now() - start) / 1000;

	console.log(`Published ${N} messages in ${elapsed.toFixed(2)} s`);
	console.log(`Throughput: ${(N / elapsed).toFixed(0)} msg/s`);
	setTimeout(() => conn.close(), 1000);
})();
