import { Colors } from '@/constants/colors/colors';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useEffect, useRef } from 'react';
import { Animated, Modal, StyleSheet, Text, View } from 'react-native';
import { RFValue } from 'react-native-responsive-fontsize';

const FavoriteModal = ({
  visible,
  type,
  teamName,
}: {
  visible: boolean;
  type: 'add' | 'remove';
  teamName: string;
}) => {
  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.88)).current;

  useEffect(() => {
    if (visible) {
      opacity.setValue(0);
      scale.setValue(0.88);

      Animated.parallel([
        Animated.sequence([
          Animated.timing(opacity, {
            toValue: 1,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.delay(1500),
          Animated.timing(opacity, {
            toValue: 0,
            duration: 300,
            useNativeDriver: true,
          }),
        ]),

        Animated.spring(scale, {
          toValue: 1,
          speed: 18,
          bounciness: 5,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible, opacity, scale]);

  const isAdding = type === 'add';
  const accentColor = isAdding ? Colors.YELLOW_LIGHT : Colors.RED_CHANGE_PLAYER;

  return (
    <Modal
      transparent
      visible={visible}
      animationType="fade"
      statusBarTranslucent
    >
      <View style={styles.overlay}>
        <Animated.View
          style={[
            styles.modal,
            {
              opacity,
              transform: [{ scale }],
            },
          ]}
        >
          <View
            style={[
              styles.iconContainer,
              {
                backgroundColor: isAdding
                  ? 'rgba(255,211,106,0.13)'
                  : 'rgba(255,100,120,0.13)',
                borderColor: isAdding
                  ? 'rgba(255,211,106,0.25)'
                  : 'rgba(255,100,120,0.25)',
              },
            ]}
          >
            <MaterialIcons
              name={isAdding ? 'favorite' : 'favorite-border'}
              size={37}
              color={accentColor}
            />
          </View>

          <Text style={styles.title}>
            {isAdding ? '¡Equipo agregado!' : 'Equipo eliminado'}
          </Text>

          <Text style={styles.team_name} numberOfLines={2}>
            {teamName}
          </Text>

          <View
            style={[
              styles.messageContainer,
              {
                backgroundColor: isAdding
                  ? 'rgba(255,211,106,0.09)'
                  : 'rgba(255,100,120,0.09)',
              },
            ]}
          >
            <Text style={[styles.message, { color: accentColor }]}>
              {isAdding ? 'Agregado a favoritos' : 'Eliminado de favoritos'}
            </Text>
          </View>

          <View style={styles.bottomAccent}>
            <View
              style={[
                styles.bottomAccentLine,
                { backgroundColor: accentColor },
              ]}
            />
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(3,12,24,0.78)',
    paddingHorizontal: 25,
  },

  modal: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: '#172F4A',
    borderRadius: 25,
    paddingTop: 27,
    paddingHorizontal: 22,
    paddingBottom: 23,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(120,175,225,0.23)',
    elevation: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 18,
    overflow: 'hidden',
  },

  iconContainer: {
    width: 75,
    height: 75,
    borderRadius: 24,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 17,
  },

  title: {
    fontSize: RFValue(18),
    fontWeight: '900',
    color: Colors.WHITE_GRAY,
    textAlign: 'center',
  },

  team_name: {
    fontSize: RFValue(14),
    fontWeight: '800',
    color: '#AFC5DF',
    textAlign: 'center',
    marginTop: 8,
  },

  messageContainer: {
    width: '100%',
    paddingVertical: 11,
    paddingHorizontal: 12,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 19,
  },

  message: {
    fontSize: RFValue(12),
    fontWeight: '900',
    textAlign: 'center',
  },

  bottomAccent: {
    width: '100%',
    height: 3,
    borderRadius: 5,
    backgroundColor: 'rgba(255,255,255,0.07)',
    marginTop: 20,
    overflow: 'hidden',
  },

  bottomAccentLine: {
    width: '40%',
    height: '100%',
    alignSelf: 'center',
    borderRadius: 5,
  },
});

export default FavoriteModal;
