import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform, Modal } from 'react-native';
import { RefreshCw, Sparkles, X } from 'lucide-react-native';

export default function UpdatePrompt() {
  const [updateAvailable, setUpdateAvailable] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [waitingWorker, setWaitingWorker] = useState<ServiceWorker | null>(null);

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined' || !('serviceWorker' in navigator)) {
      return;
    }

    const onInstalled = (worker: ServiceWorker) => {
      setWaitingWorker(worker);
      setUpdateAvailable(true);
    };

    const handleRegistration = (reg: ServiceWorkerRegistration) => {
      // Si ya hay un worker esperando
      if (reg.waiting) {
        onInstalled(reg.waiting);
        return;
      }

      // Si se encuentra una nueva versión instalándose
      reg.onupdatefound = () => {
        const installingWorker = reg.installing;
        if (!installingWorker) return;

        installingWorker.onstatechange = () => {
          if (installingWorker.state === 'installed') {
            if (navigator.serviceWorker.controller) {
              onInstalled(installingWorker);
            }
          }
        };
      };
    };

    const initSW = () => {
      navigator.serviceWorker
        .register('/sw.js')
        .then((reg) => {
          handleRegistration(reg);

          // Verificar si hay actualizaciones al volver al foco
          window.addEventListener('focus', () => {
            reg.update().catch(() => {});
          });
        })
        .catch((err) => {
          console.warn('[PWA] Error en registro de ServiceWorker:', err);
        });
    };

    if (document.readyState === 'complete') {
      initSW();
    } else {
      window.addEventListener('load', initSW);
    }

    // Escuchar evento de cambio de controlador para recargar
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      window.location.reload();
    });
  }, []);

  const handleUpdate = () => {
    setUpdating(true);
    try {
      if (waitingWorker) {
        waitingWorker.postMessage({ type: 'SKIP_WAITING' });
      }
      // Si en 800ms no ha recargado el controllerchange, forzar reload
      setTimeout(() => {
        window.location.reload();
      }, 800);
    } catch {
      window.location.reload();
    }
  };

  const handleDismiss = () => {
    setUpdateAvailable(false);
  };

  if (!updateAvailable) {
    return null;
  }

  return (
    <View style={styles.floatingContainer}>
      <View style={styles.card}>
        <View style={styles.headerRow}>
          <View style={styles.badge}>
            <Sparkles size={16} color="#ec4899" />
            <Text style={styles.badgeText}>SoulDay Kids</Text>
          </View>
          <TouchableOpacity onPress={handleDismiss} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <X size={18} color="#94a3b8" />
          </TouchableOpacity>
        </View>

        <Text style={styles.title}>¡Nueva versión disponible!</Text>
        <Text style={styles.description}>
          Hemos añadido mejoras y actualizado la imagen del sistema. Pulsa actualizar para aplicarlas al instante sin cerrar tu sesión.
        </Text>

        <View style={styles.actionRow}>
          <TouchableOpacity
            style={[styles.updateButton, updating && styles.updatingButton]}
            onPress={handleUpdate}
            disabled={updating}
            activeOpacity={0.85}
          >
            <RefreshCw size={16} color="#ffffff" style={updating ? styles.spinIcon : undefined} />
            <Text style={styles.updateButtonText}>
              {updating ? 'Actualizando...' : 'Actualizar Ahora'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.laterButton} onPress={handleDismiss}>
            <Text style={styles.laterButtonText}>Más tarde</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  floatingContainer: {
    position: 'absolute',
    bottom: 24,
    left: 16,
    right: 16,
    zIndex: 99999,
    alignItems: 'center',
  },
  card: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 18,
    shadowColor: '#ec4899',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 18,
    elevation: 12,
    borderWidth: 1.5,
    borderColor: '#fce7f3',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fdf2f8',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 6,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#ec4899',
    letterSpacing: 0.3,
  },
  title: {
    fontSize: 17,
    fontWeight: '800',
    color: '#0f172a',
    marginBottom: 6,
  },
  description: {
    fontSize: 13,
    color: '#64748b',
    lineHeight: 18,
    marginBottom: 16,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  updateButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ec4899',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 14,
    gap: 8,
    shadowColor: '#ec4899',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  updatingButton: {
    backgroundColor: '#f472b6',
  },
  updateButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '700',
  },
  laterButton: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 14,
    backgroundColor: '#f1f5f9',
  },
  laterButtonText: {
    color: '#64748b',
    fontSize: 13,
    fontWeight: '600',
  },
  spinIcon: {
    // Para web la animación se maneja con render
  },
});
