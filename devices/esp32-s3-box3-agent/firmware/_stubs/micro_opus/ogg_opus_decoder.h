/* IntelliSense stub — not used in actual ESP-IDF build */
#pragma once
#include <stdint.h>
#include <stddef.h>
namespace micro_opus {
  enum OggOpusResult { OGG_OPUS_OK = 0, OGG_OPUS_ERROR = -1 };
  class OggOpusDecoder {
  public:
    OggOpusDecoder(bool crc, int sample_rate, int channels) { (void)crc; (void)sample_rate; (void)channels; }
    OggOpusResult decode(const uint8_t *in, size_t in_len,
                         uint8_t *out, size_t out_len,
                         size_t &bytes_consumed, size_t &samples_decoded) {
      (void)in; (void)in_len; (void)out; (void)out_len;
      bytes_consumed = 0; samples_decoded = 0; return OGG_OPUS_OK;
    }
    uint32_t get_sample_rate() const { return 48000; }
  };
}
