import { Colors } from '@/constants/colors/colors';
import { Category } from '@/types/league_list';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

export default function League_table_headers({ league }: { league: Category }) {
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();

  if (!league?.sub_categories) return null;

  return (
    <View style={styles.leagueContainer}>
      {/* ENCABEZADO DE CATEGORÍA */}
      <Pressable
        style={({ pressed }) => [
          styles.categoryHeader,
          isOpen && styles.categoryHeaderOpen,
          pressed && styles.categoryHeaderPressed,
        ]}
        onPress={() => setIsOpen((previous) => !previous)}
        accessibilityRole="button"
        accessibilityState={{ expanded: isOpen }}
      >
        <View style={styles.categoryAccent} />

        <View style={styles.categoryTextContainer}>
          <Text style={styles.categoryEyebrow}>COMPETICIONES</Text>

          <Text style={styles.leagueName}>{league.name}</Text>

          <Text style={styles.categoryDescription}>
            {league.sub_categories.length}{' '}
            {league.sub_categories.length === 1
              ? 'campeonato disponible'
              : 'campeonatos disponibles'}
          </Text>
        </View>

        <View
          style={[
            styles.chevronContainer,
            isOpen && styles.chevronContainerOpen,
          ]}
        >
          <Text style={styles.chevron}>{isOpen ? '⌃' : '⌄'}</Text>
        </View>
      </Pressable>

      {/* LISTA DE CAMPEONATOS */}
      {isOpen && (
        <View style={styles.expandedContent}>
          {league.sub_categories.map((subcategory, index) => (
            <View key={subcategory.id}>
              <Pressable
                style={({ pressed }) => [
                  styles.subcategoryRow,
                  pressed && styles.subcategoryRowPressed,
                ]}
                onPress={() =>
                  router.push({
                    pathname: '/league/[league]',
                    params: {
                      league: subcategory.id,
                      url_name: subcategory.url_name,
                    },
                  })
                }
                android_ripple={{
                  color: 'rgba(255, 211, 91, 0.10)',
                }}
              >
                {/* ESCUDO */}
                <View style={styles.imageContainer}>
                  <Image
                    source={{
                      uri: `https://api.promiedos.com.ar/images/league/${subcategory.id}/2`,
                    }}
                    style={styles.leagueImage}
                    resizeMode="contain"
                  />
                </View>

                {/* NOMBRE */}
                <View style={styles.nameContainer}>
                  <Text
                    style={styles.subcategoryName}
                    numberOfLines={2}
                    ellipsizeMode="tail"
                  >
                    {subcategory.name}
                  </Text>
                </View>

                {/* BOTÓN VER */}
                <View style={styles.viewButton}>
                  <Text style={styles.viewButtonText}>VER</Text>
                  <Text style={styles.viewArrow}>→</Text>
                </View>
              </Pressable>

              {/* SEPARADOR */}
              {index < league.sub_categories.length - 1 && (
                <View style={styles.separator} />
              )}
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  // CONTENEDOR GENERAL
  leagueContainer: {
    width: '100%',
    marginBottom: 16,
    backgroundColor: '#10243B',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(143, 174, 210, 0.14)',
    overflow: 'hidden',
  },

  // ENCABEZADO DE CATEGORÍA
  categoryHeader: {
    minHeight: 104,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 17,
    paddingHorizontal: 16,
    backgroundColor: '#142B45',
  },

  categoryHeaderOpen: {
    backgroundColor: '#193451',
  },

  categoryHeaderPressed: {
    opacity: 0.88,
  },

  categoryAccent: {
    width: 4,
    alignSelf: 'stretch',
    borderRadius: 5,
    backgroundColor: Colors.YELLOW_LIGHT,
    marginRight: 14,
  },

  categoryTextContainer: {
    flex: 1,
    minWidth: 0,
  },

  categoryEyebrow: {
    color: Colors.YELLOW_LIGHT,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.7,
    marginBottom: 5,
  },

  leagueName: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: '900',
    letterSpacing: 0.2,
  },

  categoryDescription: {
    color: '#9BAFC5',
    fontSize: 12,
    marginTop: 5,
  },

  chevronContainer: {
    width: 39,
    height: 39,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 10,
  },

  chevronContainerOpen: {
    backgroundColor: 'rgba(255, 211, 91, 0.12)',
    borderColor: 'rgba(255, 211, 91, 0.25)',
  },

  chevron: {
    color: Colors.YELLOW_LIGHT,
    fontSize: 25,
    fontWeight: '700',
    lineHeight: 29,
    textAlign: 'center',
  },

  // CONTENIDO EXPANDIDO
  expandedContent: {
    backgroundColor: '#0D2035',
    paddingHorizontal: 12,
    paddingVertical: 5,
  },

  // FILA HORIZONTAL
  subcategoryRow: {
    width: '100%',
    minHeight: 84,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 10,
    borderRadius: 12,
    overflow: 'hidden',
  },

  subcategoryRowPressed: {
    backgroundColor: 'rgba(255, 211, 91, 0.08)',
  },

  // ESCUDO
  imageContainer: {
    width: 58,
    height: 58,
    flexShrink: 0,
    borderRadius: 12,
    backgroundColor: '#142B43',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 13,
  },

  leagueImage: {
    width: 46,
    height: 46,
  },

  // NOMBRE
  nameContainer: {
    flex: 1,
    minWidth: 0,
    justifyContent: 'center',
    paddingRight: 8,
  },

  subcategoryName: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
    lineHeight: 20,
  },

  // BOTÓN VER
  viewButton: {
    width: 68,
    height: 36,
    flexShrink: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    backgroundColor: 'rgba(255, 211, 91, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255, 211, 91, 0.25)',
    gap: 5,
  },

  viewButtonText: {
    color: Colors.YELLOW_LIGHT,
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 0.8,
  },

  viewArrow: {
    color: Colors.YELLOW_LIGHT,
    fontSize: 16,
    fontWeight: '800',
  },

  // SEPARADOR
  separator: {
    height: 1,
    backgroundColor: 'rgba(143, 174, 210, 0.15)',
    marginHorizontal: 8,
  },
});
