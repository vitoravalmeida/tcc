
export default function Footer() {
  return (
    <footer className="w-full bg-primary-dark text-white">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-6 py-6 sm:grid-cols-2 lg:grid-cols-4">

        {/* Endereço */}
        <section>
          <h2 className="mb-2 text-base font-semibold">
            Endereço
          </h2>

          <ul className="flex flex-col gap-1 text-sm">
            <li>Cidade</li>
            <li>Bairro</li>
            <li>Rua</li>
            <li>CEP</li>
          </ul>
        </section>

        {/* Redes Sociais */}
        <section>
          <h2 className="mb-2 text-base font-semibold">
            Redes Sociais
          </h2>

          <ul className="flex flex-col gap-1 text-sm">
            <li>Rede X</li>
            <li>Rede Y</li>
            <li>Rede Z</li>
          </ul>
        </section>

        {/* Navegação */}
        <nav aria-label="Navegação do rodapé">
          <h2 className="mb-2 text-base font-semibold">
            Navegação
          </h2>

          <ul className="flex flex-col gap-1 text-sm">
            <li>
              <a href="#inicio" className="hover:underline">
                Início
              </a>
            </li>

            <li>
              <a href="#campanhas" className="hover:underline">
                Campanhas em Destaque
              </a>
            </li>

            <li>
              <a href="#beneficios" className="hover:underline">
                Benefícios
              </a>
            </li>

            <li>
              <a href="#sobre" className="hover:underline">
                Sobre
              </a>
            </li>

            <li>
              <a href="/campanhas" className="hover:underline">
                Explorar Campanhas
              </a>
            </li>
          </ul>
        </nav>

        {/* Contatos */}
        <section>
          <h2 className="mb-2 text-base font-semibold">
            Contatos
          </h2>

          <ul className="flex flex-col gap-1 text-sm">
            <li>Email</li>
            <li>Telefone</li>
            <li>WhatsApp</li>
          </ul>
        </section>

      </div>
    </footer>
  );
}
