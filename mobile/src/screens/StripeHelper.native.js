import React, { useEffect, useState } from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import { useStripe, StripeProvider } from '@stripe/stripe-react-native';

// La publishable key se obtiene en orden de preferencia:
//   1. Del backend (/config/stripe) — fuente única de verdad
//   2. De la variable de entorno EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY (fallback)
// Así no hay que duplicar la clave en mobile y backend, y nada va hardcodeado.
const API_URL = process.env.EXPO_PUBLIC_API_URL;
const FALLBACK_KEY = process.env.EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY || '';

/**
 * Valida que la publishable key tenga el formato esperado.
 * Una publishable key real de Stripe siempre empieza por pk_test_ o pk_live_.
 * Si alguien copia por error una secret key (sk_...), o el valor está vacío,
 * lo detectamos aquí y mostramos un error claro en vez del críptico mensaje
 * "Invalid API Key provided: sk_test_***" que devuelve Stripe.
 */
const isValidPublishableKey = (key) =>
    typeof key === 'string' && /^pk_(test|live)_[A-Za-z0-9]+$/.test(key.trim());

async function fetchPublishableKey() {
    if (API_URL) {
        try {
            const res = await fetch(`${API_URL}/config/stripe`);
            if (res.ok) {
                const data = await res.json();
                if (isValidPublishableKey(data?.publishableKey)) {
                    return data.publishableKey.trim();
                }
            }
        } catch (e) {
            // Caemos al fallback de variable de entorno
        }
    }
    return isValidPublishableKey(FALLBACK_KEY) ? FALLBACK_KEY.trim() : '';
}

export const StripeWrapper = ({ children }) => {
    const [publishableKey, setPublishableKey] = useState(null);
    const [error, setError] = useState(null);

    useEffect(() => {
        let cancelled = false;
        (async () => {
            const key = await fetchPublishableKey();
            if (cancelled) return;
            if (!key) {
                setError(
                    'Publishable key de Stripe ausente o inválida.\n' +
                    'Define STRIPE_PUBLISHABLE_KEY en backend/.env ' +
                    '(valor que empieza por pk_test_... copiado desde ' +
                    'https://dashboard.stripe.com/test/apikeys).'
                );
                return;
            }
            setPublishableKey(key);
        })();
        return () => { cancelled = true; };
    }, []);

    if (error) {
        return (
            <View style={{ flex: 1, backgroundColor: '#000', justifyContent: 'center', padding: 24 }}>
                <Text style={{ color: '#FF6B6B', fontWeight: '700', fontSize: 16, marginBottom: 12 }}>
                    Configuración de Stripe incompleta
                </Text>
                <Text style={{ color: '#bbb', fontSize: 13, lineHeight: 20 }}>
                    {error}
                </Text>
            </View>
        );
    }

    if (!publishableKey) {
        return (
            <View style={{ flex: 1, backgroundColor: '#000', justifyContent: 'center', alignItems: 'center' }}>
                <ActivityIndicator color="#FFD700" />
            </View>
        );
    }

    return (
        <StripeProvider publishableKey={publishableKey}>
            {children}
        </StripeProvider>
    );
};

export const useStripePlatform = () => {
    const { initPaymentSheet, presentPaymentSheet } = useStripe();
    return {
        initPaymentSheet,
        presentPaymentSheet,
        isWeb: false
    };
};
