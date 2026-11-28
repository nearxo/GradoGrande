model.save_pretrained_gguf(
    "modelo_qwen_gguf",
    tokenizer,
    quantization_method="q4_k_m"  # También puedes usar "q8_0" si quieres más precisión
)