"""Validated authentication, settings, and action payloads."""
from decimal import Decimal
from typing import Literal
from pydantic import BaseModel, EmailStr, Field


class RegisterInput(BaseModel):
    full_name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)


class LoginInput(BaseModel):
    email: EmailStr
    password: str


class ForgotPasswordInput(BaseModel):
    email: EmailStr


class ResetPasswordInput(BaseModel):
    token: str = Field(min_length=32, max_length=256)
    password: str = Field(min_length=8, max_length=128)


class ChatInput(BaseModel):
    message: str = Field(min_length=1, max_length=4000)
    conversation_id: int | None = Field(default=None, gt=0)


class SettingsInput(BaseModel):
    full_name: str = Field(min_length=2, max_length=120)
    currency: Literal["BDT", "USD", "EUR"] = "BDT"
    language: Literal["English", "বাংলা"] = "English"


class MoneyAction(BaseModel):
    amount: Decimal = Field(gt=0, max_digits=18, decimal_places=2)


class RepaymentInput(MoneyAction):
    wallet_id: int | None = Field(default=None, gt=0)


class ChangePasswordInput(BaseModel):
    current_password: str
    new_password: str = Field(min_length=8, max_length=128)
