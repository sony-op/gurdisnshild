// aegis-core/src/ai_integration.rs
// Integration layer: Connects core scanner/sniffer to AI engine

// SECURITY: All feature extraction and inference is local-only.
// No features, scores, or metadata are sent externally. All scoring is performed in-memory.
// The integration layer is designed to prevent data leakage and ensure privacy-first operation.

use aegis_ai::{AiEngine, extract_file_features, extract_packet_features, extract_http_features};
use std::sync::Arc;

pub struct CoreAi {
    pub ai: Arc<AiEngine>,
}

impl CoreAi {
    pub fn new(model_path: &str) -> anyhow::Result<Self> {
        let ai = Arc::new(AiEngine::new(model_path)?);
        Ok(Self { ai })
    }

    pub fn score_file(&self, path: &str) -> anyhow::Result<f32> {
        let features = extract_file_features(path);
        self.ai.infer(features)
    }

    pub fn score_packet(&self, packet: &[u8]) -> anyhow::Result<f32> {
        let features = extract_packet_features(packet);
        self.ai.infer(features)
    }

    pub fn score_http(&self, http_data: &[u8]) -> anyhow::Result<f32> {
        let features = extract_http_features(http_data);
        self.ai.infer(features)
    }
}
