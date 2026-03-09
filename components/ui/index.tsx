import React from 'react';
import { TouchableOpacity, Text } from 'react-native';

export function PrimaryButton({ title, onPress }: { title: string, onPress?: () => void }) {
    return (
        <TouchableOpacity onPress={onPress} style={{ padding: 16, backgroundColor: '#B22222', borderRadius: 12, alignItems: 'center' }}>
            <Text style={{ color: '#fff', fontWeight: 'bold' }}>{title}</Text>
        </TouchableOpacity>
    );
}
