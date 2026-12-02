import React, { useState } from 'react';
import { RegistrationForm } from '@/components/forms/auth/RegistrationForm';
import { LoginForm } from '@/components/forms/auth/LoginForm';
import { cn } from '../../lib/utils.js';
import { ActivityIcon } from 'lucide-react';

export const AuthPage = () => {
    const [activeTab, setActiveTab] = useState('login');

    const baseTabStyle = 'p-1 rounded-[12px] transition-colors cursor-pointer';
    const activeTabStyle = 'bg-card text-card-foreground shadow-xs';
    const inactiveTabStyle = 'bg-transparent text-muted-foreground hover:text-foreground';

    return (
        <div className='bg-background p-4 flex flex-col gap-4 min-h-screen'>
            <div>
                <header className='flex gap-4 max-h-min font-bold items-center mb-6'>
                    <ActivityIcon
                        alt='Logo'
                        className='max-w-[1em] max-h-[1em] text-[#fcb603]'
                    />
                    <p>Patient Queue</p>
                </header>
                <div>
                    <div className='flex flex-col gap-2'>
                        <h1 className='font-bold text-xl'>Знайте свою чергу ще до приходу в клініку</h1>
                        <p className='font-medium text-[1rem] leading-relaxed'>
                            Запишіться на прийом, отримайте талон і стежте за чергою з телефона без очікування в коридорі.
                        </p>
                    </div>
                </div>
            </div>
            <div className='flex flex-col mx-auto max-w-xl w-full'>
                <div className='grid grid-cols-2 bg-muted p-1 rounded-[12px] font-medium mb-4'>
                    <button
                        type='button'
                        aria-pressed={activeTab === 'login'}
                        onClick={() => setActiveTab('login')}
                        className={cn(baseTabStyle, activeTab === 'login' ? activeTabStyle : inactiveTabStyle)}>
                        Вхід
                    </button>
                    <button
                        type='button'
                        aria-pressed={activeTab === 'register'}
                        onClick={() => setActiveTab('register')}
                        className={cn(baseTabStyle, activeTab === 'register' ? activeTabStyle : inactiveTabStyle)}>
                        Реєстрація
                    </button>
                </div>
                {activeTab === 'login' ? <LoginForm /> : <RegistrationForm onSwitchTab={() => setActiveTab('login')} />}
            </div>
        </div>
    );
};
