
import { Mail, UserRound, AtSign, LockKeyhole, GraduationCap } from "lucide-react";

import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import Label from "../../components/ui/Label";
import Select from "../../components/ui/Select";
import registerImage from "../../assets/estudante_notebook.png";

import { useNavigate, Link } from "react-router";
import { useState } from "react";
import type { FormEvent } from "react";
import { isAxiosError } from "axios";
import { register } from "../../services/authService";
import { CAMPUS_COURSES } from "../../constants/campusCourses";

export default function Register() {

    const navigate = useNavigate();

    const [name, setName] = useState("");
    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [course, setCourse] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");


    function validatePasswords(): boolean {
        if (password !== confirmPassword) {
            setError("As senhas não são iguais. Tente novamente.");
            return false;
        }

        setError("");
        return true;
    }


    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        setError("");
        setSuccess("");

        // Verificar confirmação de senha
        if (!validatePasswords()) {
            return;
        }
        setLoading(true);

        try {
            const response = await register({
                name,
                username,
                email,
                course,
                password,
            });

            navigate("/verificar-email", {
                state: {
                    email,
                    userId: response.user.id,
                },
            });
        } catch (err: unknown) {
            if (isAxiosError(err) && err.response?.status === 409) {
                setError("Email or username already in use.");
            } else if (isAxiosError(err) && err.response?.status === 400) {
                setError("Invalid registration data.");
            } else {
                setError("Unable to register. Please try again.");
            }
        } finally {
            setLoading(false);
        }
    }

    return (
        <section className="w-full">
            <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-6 md:grid-cols-2">

                {/* Coluna esquerda - Cadastro */}
                <div className="mx-auto w-full max-w-sm">

                    {/* Título */}
                    <div className="mb-6 text-center">
                        <h1 className="text-2xl font-bold text-text-primary">
                            Seja bem-vindo ao Campus Verde!
                        </h1>

                        <p className="mt-1 text-xs text-text-secondary">
                            Crie sua conta e comece a fazer a diferença
                            para o nosso campus!
                        </p>
                    </div>

                    <h2 className="mb-3 text-base font-medium text-primary">
                        Preencha seus dados cadastrais abaixo
                    </h2>

                    {/* Formulário */}
                    <form
                        className="flex flex-col gap-3"
                        onSubmit={handleSubmit}
                    >

                        {/* E-mail */}
                        <div>
                            <Label htmlFor="email" className="sr-only">
                                E-mail Institucional
                            </Label>

                            <Input
                                maxLength={255}
                                value={email}
                                onChange={(event) => setEmail(event.target.value)}
                                id="email"
                                name="email"
                                type="email"
                                placeholder="Informe seu e-mail institucional"
                                autoComplete="email"
                                icon={<Mail size={18} />}
                                required
                            />
                        </div>

                        {/* Nome completo */}
                        <div>
                            <Label htmlFor="name" className="sr-only">
                                Nome completo
                            </Label>

                            <Input
                                maxLength={150}
                                value={name}
                                onChange={(event) => setName(event.target.value)}
                                id="name"
                                name="name"
                                type="text"
                                placeholder="Informe seu nome completo"
                                autoComplete="name"
                                icon={<UserRound size={18} />}
                                required
                            />
                        </div>

                        {/* Nome de usuário */}
                        <div>
                            <Label htmlFor="username" className="sr-only">
                                Nome de usuário
                            </Label>

                            <Input
                                minLength={3}
                                maxLength={100}
                                value={username}
                                onChange={(event) => setUsername(event.target.value)}
                                id="username"
                                name="username"
                                type="text"
                                placeholder="Informe seu nome de usuário"
                                autoComplete="username"
                                icon={<AtSign size={18} />}
                                required
                            />
                        </div>

                        {/* Senha */}
                        <div>
                            <Label htmlFor="password" className="sr-only">
                                Senha
                            </Label>

                            <Input
                                minLength={8}
                                value={password}
                                onChange={(event) => setPassword(event.target.value)}
                                id="password"
                                name="password"
                                type="password"
                                placeholder="Informe sua senha"
                                autoComplete="new-password"
                                icon={<LockKeyhole size={18} />}
                                required
                            />
                        </div>

                        {/* Confirmar senha */}
                        <div>
                            <Label htmlFor="confirmPassword" className="sr-only">
                                Confirme sua senha
                            </Label>

                            <Input
                                minLength={8}
                                value={confirmPassword}
                                onChange={(event) => setConfirmPassword(event.target.value)}
                                id="confirmPassword"
                                name="confirmPassword"
                                type="password"
                                placeholder="Confirme sua senha"
                                autoComplete="new-password"
                                icon={<LockKeyhole size={18} />}
                                required
                            />
                        </div>

                        {/* Curso */}
                        <div>
                            

                            <Label htmlFor="course" className="sr-only">
                                Curso
                            </Label>

                            <Select
                                id="course"
                                name="course"
                                value={course}
                                icon={<GraduationCap size={18}/>}
                                onChange={(event) => setCourse(event.target.value)}
                                required
                            >
                                
                                <option value="" disabled>
                                    Selecione seu curso
                                </option>

                                {Object.entries(CAMPUS_COURSES).map(([categoria, cursos]) => (
                                    <optgroup key={categoria} label={categoria}>
                                        {cursos.map((curso) => (
                                            <option key={curso} value={curso}>
                                                {curso}
                                            </option>
                                        ))}
                                    </optgroup>
                                ))}
                            </Select>

                        </div>

                        {/* Botão de cadastro */}
                        <Button
                            type="submit"
                            variant="primary"
                            className="mt-2 w-full"
                            disabled={loading}
                        >
                            {loading ? "Cadastrando..." : "Cadastrar"}
                        </Button>

                        {error && (
                            <p role="alert" className="text-center text-sm text-danger">
                                {error}
                            </p>
                        )}

                        {success && (
                            <p role="status" className="text-center text-sm text-success">
                                {success}
                            </p>
                        )}
                    </form>

                    {/* Link para login */}
                    <p className="mt-3 text-center text-xs text-text-secondary">
                        Já possui uma conta?{" "}
                        <Link
                            to="/login"
                            className="font-semibold text-primary hover:underline"
                        >
                            Entrar
                        </Link>
                    </p>
                </div>

                {/* Coluna direita - Imagem */}
                <div className="mx-auto flex w-full max-w-md items-center justify-center">
                    <div className="mx-auto w-full max-w-md">
                        <img
                            src={registerImage}
                            alt="Estudante utilizando notebook no campus"
                            className="aspect-square w-full rounded-xl object-cover"
                        />
                    </div>
                </div>

            </div>
        </section>
    );
}
