/* IntelliSense stub — not used in actual ESP-IDF build */
#pragma once
#include <stdint.h>
#include <stddef.h>
typedef void lv_obj_t;
typedef struct { int16_t x, y; } lv_point_t;
typedef uint32_t lv_color_t;
#define LV_HOR_RES 320
#define LV_VER_RES 240
static inline lv_obj_t *lv_scr_act(void) { return 0; }
static inline lv_obj_t *lv_canvas_create(lv_obj_t *p) { (void)p; return 0; }
