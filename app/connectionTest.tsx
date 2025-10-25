import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ConnectionTest() {
  const [url, setUrl] = useState('http://192.168.0.108:3001');
  const [endpoint, setEndpoint] = useState('/api/auth/signup');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  const testConnection = async () => {
    setIsLoading(true);
    setResult(null);

    try {
      const testData = {
        firstName: 'Test',
        lastName: 'User',
        email: 'test@example.com',
        password: 'test123'
      };

      console.log(`Testing connection to: ${url}${endpoint}`);

      const response = await fetch(`${url}${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(testData),
      });

      const data = await response.json();

      if (response.ok) {
        setResult(`✅ Success!\nStatus: ${response.status}\nResponse: ${JSON.stringify(data, null, 2)}`);
      } else {
        setResult(`⚠️ Server responded with error:\nStatus: ${response.status}\nResponse: ${JSON.stringify(data, null, 2)}`);
      }
    } catch (error) {
      setResult(`❌ Connection failed:\n${error instanceof Error ? error.message : 'Unknown error'}\n\nThis usually means:\n• Backend server is not running\n• Wrong port number\n• Server is not accessible from this device`);
    } finally {
      setIsLoading(false);
    }
  };

  const testCommonPorts = (port: number) => {
    setUrl(`http://localhost:${port}`);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        <Text style={styles.title}>Backend Connection Test</Text>
        <Text style={styles.subtitle}>Test your backend server connection</Text>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Server URL</Text>
          <TextInput
            style={styles.input}
            value={url}
            onChangeText={setUrl}
            placeholder="http://localhost:3001"
            autoCapitalize="none"
            autoCorrect={false}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Endpoint</Text>
          <TextInput
            style={styles.input}
            value={endpoint}
            onChangeText={setEndpoint}
            placeholder="/api/auth/signup"
            autoCapitalize="none"
            autoCorrect={false}
          />
        </View>

        <View style={styles.buttonGroup}>
          <TouchableOpacity
            style={[styles.button, styles.primaryButton]}
            onPress={testConnection}
            disabled={isLoading}
          >
            <Text style={styles.primaryButtonText}>
              {isLoading ? 'Testing...' : 'Test Connection'}
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>Quick Port Tests:</Text>
        <View style={styles.portButtons}>
          {[3001, 5000, 8000, 8080, 4000].map((port) => (
            <TouchableOpacity
              key={port}
              style={styles.portButton}
              onPress={() => testCommonPorts(port)}
            >
              <Text style={styles.portButtonText}>Port {port}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {result && (
          <View style={styles.resultContainer}>
            <Text style={styles.resultTitle}>Result:</Text>
            <Text style={styles.resultText}>{result}</Text>
          </View>
        )}

        <View style={styles.helpContainer}>
          <Text style={styles.helpTitle}>Troubleshooting Tips:</Text>
          <Text style={styles.helpText}>
            • Make sure your backend server is running{'\n'}
            • Check if the server is running on a different port{'\n'}
            • Verify your firewall settings{'\n'}
            • Try accessing the server from a browser first
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0a',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#00ff00',
    textAlign: 'center',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: '#a0f0a0',
    textAlign: 'center',
    marginBottom: 30,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    color: '#a0f0a0',
    marginBottom: 8,
    fontWeight: '600',
  },
  input: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(0, 255, 0, 0.3)',
    borderRadius: 8,
    padding: 15,
    fontSize: 16,
    color: '#fff',
  },
  buttonGroup: {
    marginBottom: 20,
  },
  button: {
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  primaryButton: {
    backgroundColor: '#00ff00',
  },
  primaryButtonText: {
    color: '#000',
    fontSize: 16,
    fontWeight: 'bold',
  },
  sectionTitle: {
    fontSize: 18,
    color: '#00ff00',
    marginBottom: 15,
    fontWeight: '600',
  },
  portButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 30,
  },
  portButton: {
    backgroundColor: 'rgba(0, 255, 0, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(0, 255, 0, 0.5)',
    borderRadius: 6,
    padding: 10,
    minWidth: 80,
    alignItems: 'center',
  },
  portButtonText: {
    color: '#00ff00',
    fontSize: 14,
    fontWeight: '600',
  },
  resultContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(0, 255, 0, 0.3)',
    borderRadius: 8,
    padding: 15,
    marginBottom: 20,
  },
  resultTitle: {
    fontSize: 16,
    color: '#00ff00',
    fontWeight: 'bold',
    marginBottom: 10,
  },
  resultText: {
    color: '#fff',
    fontSize: 14,
    lineHeight: 20,
    fontFamily: 'monospace',
  },
  helpContainer: {
    backgroundColor: 'rgba(255, 193, 7, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 193, 7, 0.3)',
    borderRadius: 8,
    padding: 15,
  },
  helpTitle: {
    fontSize: 16,
    color: '#ffc107',
    fontWeight: 'bold',
    marginBottom: 10,
  },
  helpText: {
    color: '#fff',
    fontSize: 14,
    lineHeight: 20,
  },
});
