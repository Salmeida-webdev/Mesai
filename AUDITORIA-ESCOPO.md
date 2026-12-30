# Revisão de entrega

## Implementado e verificado localmente

- Contas individuais, cadastro de estabelecimento, sessões revogáveis, isolamento por empresa e contas demonstrativas com preenchimento por perfil.
- Cardápio, fichas técnicas, múltiplos sabores, baixa proporcional, perdas, pedidos, produção, reservas e delivery.
- Pagamentos manuais, troco, cancelamento antes do preparo com devolução de estoque, fidelidade por código, comissões e conferência manual de recebimentos.
- Assistente por intenções em português, consultas ao banco e voz do navegador quando suportada.
- PWA com manifesto, ícones, cache da interface e fila de pedidos do garçom.
- Testes automatizados de API em SQLite e testes de navegação responsiva em Chromium.

## Limites de homologação

- Integrações externas de pagamento, emissão fiscal, GPS, marketplaces, impressão física automática e IA externa não estão conectadas. O navegador oferece impressão manual.
- A ativação do microfone e a instalação PWA dependem do navegador e precisam de teste em aparelhos reais.
- A fila offline requer sessão válida e conexão para sincronização. Recursos ainda não visitados podem não estar no cache.
- A verificação de e-mail, recuperação automática de senha, backups operacionais e rotinas de restauração precisam de configuração antes de uso comercial com dados reais.
- A execução integral dos quatro cenários do escopo em dispositivos e impressoras reais permanece pendente.
