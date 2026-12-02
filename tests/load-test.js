const amqp = require("amqplib");

const N = Number(process.argv[2] || 1000);
const API = process.env.API_URL || "http://localhost:3000/pedidos";
const AMQP_URL = process.env.AMQP_URL || "amqp://guest:guest@localhost:5672";
const QUEUES = ["notifications", "payments"];

const sleep = (ms) => new Promise ((r) => setTimeout(r,ms));

(async () => {
	const conn = await amqp.connect(AMQP_URL);
	const ch = await conn.createChannel();

	const start = Date.now();
	for(let i = 0; i < N; i++){
		const res = await fetch(API, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body : JSON.stringify({ item: "load", valor: 1 }),
		});
		if (!res.ok) throw new Error(`POST failed with ${res.status}`);
	}
	const published = Date.now();
	console.log(`Sent ${N} orders via HTTP in ${((published - start) / 1000).toFixed(2)} s`);
	
	while (true) {
		let total = 0;
		for (const q of QUEUES) total += (await ch.checkQueue(q)).messageCount;
		if (total === 0) break;
		await sleep(50);
	}
	const sec = (Date.now() - start) / 1000;

	console.log(`Drained both queues in ${sec.toFixed(2)} s`);
	console.log(`End-to-end: ${(N / sec).toFixed(0)} orders/s`);
	await conn.close();
})().catch((e) => { 
	console.error(e.message); 
	process.exit(1);
});
