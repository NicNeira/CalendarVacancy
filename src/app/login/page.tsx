import { LoginForm } from '@/components/auth/LoginForm';
import { ToogleButton } from '@/components/ui/ToogleButton';

export default function LoginPage() {
    return (
        <>
            <ToogleButton />
            <div className="min-h-screen flex items-center justify-center bg-white dark:bg-[#212121] transition-colors duration-200 dark:text-white">
                <LoginForm />
            </div>
        </>
    );
}
