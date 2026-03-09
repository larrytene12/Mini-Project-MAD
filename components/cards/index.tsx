import React from 'react';
import { View, Text } from 'react-native';

export function CardBase({ children }: { children: React.ReactNode }) {
    return (
        <View style={{ padding: 16, backgroundColor: '#fff', borderRadius: 16, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 10 }}>
            {children}
        </View>
    );
}
