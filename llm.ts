import { ChatOpenAI } from "@langchain/openai";

// const model = new ChatOpenAI({
//     apiKey: "lm-studio", // ใส่ API Key ตรงนี้
//     configuration: {
//         baseURL: "https://chevron-colony-plenty.ngrok-free.dev/v1", // ใส่ URL ตรงนี้
//     },
//     modelName: "openai/gpt-oss-20b", // ใส่ชื่อโมเดล
// });

const model = new ChatOpenAI({
    apiKey: "lm-studio", // ใส่ API Key ตรงนี้
    configuration: {
        baseURL: "http://127.0.0.1:1234/v1", // ใส่ URL ตรงนี้
    },
    modelName: "google/gemma-3-12b", // ใส่ชื่อโมเดล
});

export {model};