use chrono::{DateTime, Utc};
use jsonwebtoken::{Algorithm, DecodingKey, Validation, dangerous::insecure_decode, decode};
use serde::Deserialize;
use thiserror::Error;
use uuid::Uuid;

#[derive(Debug, Error)]
pub enum TokenClaimsError {
    #[error("failed to decode JWT: {0}")]
    Decode(#[from] jsonwebtoken::errors::Error),
    #[error("missing `exp` claim in token")]
    MissingExpiration,
    #[error("invalid `exp` value `{0}`")]
    InvalidExpiration(i64),
    #[error("missing `sub` claim in token")]
    MissingSubject,
    #[error("invalid `sub` value: {0}")]
    InvalidSubject(String),
    #[error("AUTH_SECRET not configured")]
    MissingSecret,
    #[error("missing `email` claim in token")]
    MissingEmail,
    #[error("missing `userId` claim in StarGuard token")]
    MissingUserId,
}

#[derive(Debug, Deserialize)]
struct ExpClaim {
    exp: Option<i64>,
}

#[derive(Debug, Deserialize)]
struct SubClaim {
    sub: Option<String>,
}

/// Claims expected in a StarGuard-issued JWT.
#[derive(Debug, Deserialize)]
pub struct StarGuardClaims {
    pub sub: Option<String>,
    pub userId: Option<String>,
    pub walletAddress: Option<String>,
    pub role: Option<String>,
    pub email: Option<String>,
    pub exp: Option<i64>,
    pub iat: Option<i64>,
}

/// Extract the expiration timestamp from a JWT without verifying its signature.
pub fn extract_expiration(token: &str) -> Result<DateTime<Utc>, TokenClaimsError> {
    let data = insecure_decode::<ExpClaim>(token)?;
    let exp = data.claims.exp.ok_or(TokenClaimsError::MissingExpiration)?;
    DateTime::from_timestamp(exp, 0).ok_or(TokenClaimsError::InvalidExpiration(exp))
}

/// Extract the subject (user ID) from a JWT without verifying its signature.
pub fn extract_subject(token: &str) -> Result<Uuid, TokenClaimsError> {
    let data = insecure_decode::<SubClaim>(token)?;
    let sub = data.claims.sub.ok_or(TokenClaimsError::MissingSubject)?;
    Uuid::parse_str(&sub).map_err(|_| TokenClaimsError::InvalidSubject(sub))
}

/// Decode StarGuard claims without signature verification.
/// Used to reconstruct a profile from the stored JWT after restart.
pub fn decode_starguard_claims_unverified(token: &str) -> Result<StarGuardClaims, TokenClaimsError> {
    let data = insecure_decode::<StarGuardClaims>(token)?;
    Ok(data.claims)
}

/// Verify a StarGuard JWT using HS256 and the shared `AUTH_SECRET` env var.
/// Returns the decoded claims on success.
pub fn verify_starguard_token(token: &str) -> Result<StarGuardClaims, TokenClaimsError> {
    let secret = std::env::var("AUTH_SECRET")
        .map_err(|_| TokenClaimsError::MissingSecret)?;

    let key = DecodingKey::from_secret(secret.as_bytes());
    let mut validation = Validation::new(Algorithm::HS256);
    validation.leeway = 30;

    let token_data = decode::<StarGuardClaims>(token, &key, &validation)?;
    Ok(token_data.claims)
}

/// StarWorld issues Prisma CUIDs in `userId`; local profile storage uses `Uuid`.
/// Accept RFC-4122 ids directly, otherwise derive a stable v5 from the opaque id.
pub fn starguard_user_id_to_uuid(user_id: &str) -> Result<Uuid, TokenClaimsError> {
    if let Ok(uuid) = Uuid::parse_str(user_id) {
        return Ok(uuid);
    }
    const STARGUARD_USER_NAMESPACE: Uuid = uuid::uuid!("a8f3c1e2-6b4d-4f9a-9c1e-737461726701");
    Ok(Uuid::new_v5(&STARGUARD_USER_NAMESPACE, user_id.as_bytes()))
}
